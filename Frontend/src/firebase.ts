import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification,
  User as FirebaseUser
} from 'firebase/auth';
import { axiosInstance } from './api/axiosConfig';
import { Transaction, Budget, SavingsGoal, UserProfile } from './types';
import firebaseConfig from './firebase-applet-config.json';

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Pub/Sub observer system for live React state synchronization
type ListenerType = 'transactions' | 'budgets' | 'goals' | 'user';
type CallbackFunction = (data: any) => void;

const subscribers: Record<string, CallbackFunction[]> = {
  transactions: [],
  budgets: [],
  goals: [],
  user: []
};

export const subscribeToCollection = (type: ListenerType, cb: CallbackFunction) => {
  subscribers[type].push(cb);
  return () => {
    subscribers[type] = subscribers[type].filter(fn => fn !== cb);
  };
};

const notifySubscribers = (type: ListenerType, data: any) => {
  if (subscribers[type]) {
    subscribers[type].forEach(cb => cb(data));
  }
};

class FinauraDataEngine {
  private localUser: UserProfile | null = null;
  private localTransactions: Transaction[] = [];
  private localBudgets: Budget[] = [];
  private localGoals: SavingsGoal[] = [];

  constructor() {
    this.bootSession();
  }

  // Use Firebase's real auth state listener to seamlessly keep sessions active across page reloads
  private bootSession() {
    onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          const providerId = firebaseUser.providerData && firebaseUser.providerData[0]
            ? firebaseUser.providerData[0].providerId
            : 'password';

          // Check if email needs verification
          const isGoogle = providerId === 'google.com';
          const isVerified = firebaseUser.emailVerified || isGoogle;

          if (!isVerified) {
            this.localUser = null;
            notifySubscribers('user', null);
            return;
          }

          // Sync Firebase User profile with SQL database
          const syncResponse = await axiosInstance.post('/users', {
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Finaura User',
            email: firebaseUser.email,
            firebase_uid: firebaseUser.uid,
            provider: providerId,
            role: 'User'
          });

          if (syncResponse.data && syncResponse.data.success) {
            const mysqlUser = syncResponse.data.data;
            this.localUser = {
              userId: String(mysqlUser.id),
              email: mysqlUser.email,
              displayName: mysqlUser.name,
              avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${mysqlUser.id}`,
              createdAt: mysqlUser.createdAt || new Date().toISOString()
            };

            notifySubscribers('user', this.localUser);
            await this.refetchAllForUser(this.localUser.userId);
          }
        } catch (err) {
          console.error('[Session Sync Error]:', err);
        }
      } else {
        this.localUser = null;
        this.localTransactions = [];
        this.localBudgets = [];
        this.localGoals = [];

        notifySubscribers('user', null);
        notifySubscribers('transactions', []);
        notifySubscribers('budgets', []);
        notifySubscribers('goals', []);
      }
    });
  }

  private async refetchAllForUser(userId: string) {
    try {
      const [txRes, bRes, gRes] = await Promise.all([
        axiosInstance.get(`/transactions?ownerId=${userId}`),
        axiosInstance.get(`/budgets?ownerId=${userId}`),
        axiosInstance.get(`/goals?ownerId=${userId}`)
      ]);

      if (txRes.data && txRes.data.success) {
        // Double convert all decimal/string amounts to clean floats to prevent crashes
        this.localTransactions = (txRes.data.data || []).map((tx: any) => ({
          ...tx,
          amount: parseFloat(tx.amount) || Number(tx.amount) || 0
        }));
        notifySubscribers('transactions', this.localTransactions);
      }
      if (bRes.data && bRes.data.success) {
        this.localBudgets = (bRes.data.data || []).map((b: any) => ({
          ...b,
          limitAmount: parseFloat(b.limitAmount) || Number(b.limitAmount) || 0
        }));
        notifySubscribers('budgets', this.localBudgets);
      }
      if (gRes.data && gRes.data.success) {
        this.localGoals = (gRes.data.data || []).map((g: any) => ({
          ...g,
          targetAmount: parseFloat(g.targetAmount) || Number(g.targetAmount) || 0,
          currentSaved: parseFloat(g.currentSaved) || Number(g.currentSaved) || 0
        }));
        notifySubscribers('goals', this.localGoals);
      }
    } catch (e) {
      console.error('Refetching user data files failed:', e);
    }
  }

  public isUsingMock() {
    return false;
  }

  public getConfiguration() {
    return null;
  }

  public applyConfiguration() {
    // No-op
  }

  // --- RECONCILED REAL FIREBASE AUTH OPERATIONS ---
  public async signIn(email: string, password?: string): Promise<UserProfile> {
    if (!email || !password) {
      throw new Error('Please enter both email and password.');
    }
    
    // Sign-in via real Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    const providerId = firebaseUser.providerData && firebaseUser.providerData[0]
      ? firebaseUser.providerData[0].providerId
      : 'password';

    const isGoogle = providerId === 'google.com';
    const isVerified = firebaseUser.emailVerified || isGoogle;

    if (!isVerified) {
      const err = new Error('EMAIL_NOT_VERIFIED');
      (err as any).code = 'auth/email-not-verified';
      throw err;
    }

    // Sync database user rows
    const syncResponse = await axiosInstance.post('/users', {
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Finaura User',
      email: firebaseUser.email || email,
      firebase_uid: firebaseUser.uid,
      provider: 'password',
      role: 'User'
    });

    if (syncResponse.data && syncResponse.data.success) {
      const mysqlUser = syncResponse.data.data;
      this.localUser = {
        userId: String(mysqlUser.id),
        email: mysqlUser.email,
        displayName: mysqlUser.name,
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${mysqlUser.id}`,
        createdAt: mysqlUser.createdAt || new Date().toISOString()
      };

      notifySubscribers('user', this.localUser);
      await this.refetchAllForUser(this.localUser.userId);
      return this.localUser;
    } else {
      throw new Error('Verification completed, but profile sync backends failed.');
    }
  }

  public async signUp(email: string, password?: string, displayName?: string): Promise<UserProfile> {
    if (!email || !password) {
      throw new Error('Please enter both email and password.');
    }
    if (!displayName) {
      throw new Error('Please enter a display name.');
    }

    // Register user profile via Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // Update optional Firebase Profile name
    try {
      await updateProfile(firebaseUser, { displayName });
    } catch (e) {
      console.warn('Set profile displayName caught exception:', e);
    }

    // Send verification email
    try {
      await sendEmailVerification(firebaseUser);
    } catch (sendErr) {
      console.error('sendEmailVerification error:', sendErr);
    }

    // Since we require email verification, we do NOT sync database rows or trigger login.
    // Instead we throw a special error so AuthScreen can show the verification instruction message.
    const err = new Error('Verification email sent. Please verify your email before continuing.');
    (err as any).code = 'auth/signup-verification-sent';
    throw err;
  }

  public async resendVerificationEmail(): Promise<void> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      throw new Error('No user is currently authenticated to receive a verification email.');
    }
    await sendEmailVerification(firebaseUser);
  }

  public async googleLogin(): Promise<UserProfile> {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const firebaseUser = userCredential.user;

    // Sync user with our database
    const syncResponse = await axiosInstance.post('/users', {
      name: firebaseUser.displayName || 'Google User',
      email: firebaseUser.email,
      firebase_uid: firebaseUser.uid,
      provider: 'google.com',
      role: 'User'
    });

    if (syncResponse.data && syncResponse.data.success) {
      const mysqlUser = syncResponse.data.data;
      this.localUser = {
        userId: String(mysqlUser.id),
        email: mysqlUser.email,
        displayName: mysqlUser.name,
        avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${mysqlUser.id}`,
        createdAt: mysqlUser.createdAt || new Date().toISOString()
      };

      notifySubscribers('user', this.localUser);
      await this.refetchAllForUser(this.localUser.userId);
      return this.localUser;
    } else {
      throw new Error('Google identity verified, but database profile sync failed.');
    }
  }

  public async logOut() {
    await signOut(auth);
    this.localUser = null;
    this.localTransactions = [];
    this.localBudgets = [];
    this.localGoals = [];

    notifySubscribers('user', null);
    notifySubscribers('transactions', []);
    notifySubscribers('budgets', []);
    notifySubscribers('goals', []);
  }

  public getCurrentUser(): UserProfile | null {
    return this.localUser;
  }

  // --- TRANSACTIONS REST CRUD ---
  public getTransactions(): Transaction[] {
    return this.localTransactions;
  }

  public async addTransaction(tx: Omit<Transaction, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    if (!this.localUser) throw new Error('Unauthenticated transaction logging attempt.');
    
    const response = await axiosInstance.post('/transactions', {
      ...tx,
      ownerId: this.localUser.userId
    });

    if (response.data && response.data.success) {
      const savedTx = response.data.data;
      if (savedTx) {
        savedTx.amount = parseFloat(savedTx.amount) || Number(savedTx.amount) || 0;
      }
      await this.refetchAllForUser(this.localUser.userId);
      return savedTx;
    } else {
      throw new Error(response.data.message || 'Failed to sync transaction to backend.');
    }
  }

  public async updateTransaction(id: string, updates: Partial<Transaction>): Promise<void> {
    if (!this.localUser) throw new Error('Unauthenticated transaction edit attempt.');

    // Remove immutable fields for safe MySQL update payload
    const { id: _, ownerId: __, createdAt: ___, updatedAt: ____, ...editableUpdates } = updates as any;

    const response = await axiosInstance.put(`/transactions/${id}`, editableUpdates);
    if (response.data && response.data.success) {
      await this.refetchAllForUser(this.localUser.userId);
    } else {
      throw new Error(response.data.message || 'Failed to update transaction in backend.');
    }
  }

  public async deleteTransaction(id: string): Promise<void> {
    if (!this.localUser) throw new Error('Unauthenticated transaction deletion attempt.');

    const response = await axiosInstance.delete(`/transactions/${id}`);
    if (response.data && response.data.success) {
      await this.refetchAllForUser(this.localUser.userId);
    } else {
      throw new Error(response.data.message || 'Failed to delete transaction from backend.');
    }
  }

  // --- BUDGETS REST CRUD ---
  public getBudgets(): Budget[] {
    return this.localBudgets;
  }

  public async addBudget(b: Omit<Budget, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>): Promise<Budget> {
    if (!this.localUser) throw new Error('Unauthenticated budget mapping attempt.');

    const response = await axiosInstance.post('/budgets', {
      ...b,
      ownerId: this.localUser.userId
    });

    if (response.data && response.data.success) {
      const savedB = response.data.data;
      if (savedB) {
        savedB.limitAmount = parseFloat(savedB.limitAmount) || Number(savedB.limitAmount) || 0;
      }
      await this.refetchAllForUser(this.localUser.userId);
      return savedB;
    } else {
      throw new Error(response.data.message || 'Failed to establish category limit in backend.');
    }
  }

  public async updateBudget(id: string, updates: Partial<Budget>): Promise<void> {
    if (!this.localUser) throw new Error('Unauthenticated budget modifier attempt.');

    const { id: _, ownerId: __, createdAt: ___, updatedAt: ____, ...editableUpdates } = updates as any;

    const response = await axiosInstance.put(`/budgets/${id}`, editableUpdates);
    if (response.data && response.data.success) {
      await this.refetchAllForUser(this.localUser.userId);
    } else {
      throw new Error(response.data.message || 'Failed to adjust budget limits in backend.');
    }
  }

  public async deleteBudget(id: string): Promise<void> {
    if (!this.localUser) throw new Error('Unauthenticated budget purge attempt.');

    const response = await axiosInstance.delete(`/budgets/${id}`);
    if (response.data && response.data.success) {
      await this.refetchAllForUser(this.localUser.userId);
    } else {
      throw new Error(response.data.message || 'Failed to discard category target.');
    }
  }

  // --- SAVINGS GOALS REST CRUD ---
  public getGoals(): SavingsGoal[] {
    return this.localGoals;
  }

  public async addGoal(g: Omit<SavingsGoal, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>): Promise<SavingsGoal> {
    if (!this.localUser) throw new Error('Unauthenticated goal planning attempt.');

    const response = await axiosInstance.post('/goals', {
      ...g,
      ownerId: this.localUser.userId
    });

    if (response.data && response.data.success) {
      const savedGoal = response.data.data;
      if (savedGoal) {
        savedGoal.targetAmount = parseFloat(savedGoal.targetAmount) || Number(savedGoal.targetAmount) || 0;
        savedGoal.currentSaved = parseFloat(savedGoal.currentSaved) || Number(savedGoal.currentSaved) || 0;
      }
      await this.refetchAllForUser(this.localUser.userId);
      return savedGoal;
    } else {
      throw new Error(response.data.message || 'Failed to set savings goal in backend.');
    }
  }

  public async updateGoal(id: string, updates: Partial<SavingsGoal>): Promise<void> {
    if (!this.localUser) throw new Error('Unauthenticated goal edit attempt.');

    const { id: _, ownerId: __, createdAt: ___, updatedAt: ____, ...editableUpdates } = updates as any;

    const response = await axiosInstance.put(`/goals/${id}`, editableUpdates);
    if (response.data && response.data.success) {
      await this.refetchAllForUser(this.localUser.userId);
    } else {
      throw new Error(response.data.message || 'Failed to update milestone profile in backend.');
    }
  }

  public async deleteGoal(id: string): Promise<void> {
    if (!this.localUser) throw new Error('Unauthenticated milestone delete attempt.');

    const response = await axiosInstance.delete(`/goals/${id}`);
    if (response.data && response.data.success) {
      await this.refetchAllForUser(this.localUser.userId);
    } else {
      throw new Error(response.data.message || 'Failed to delete milestone record.');
    }
  }
}

export const dataEngine = new FinauraDataEngine();
