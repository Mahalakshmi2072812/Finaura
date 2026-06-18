export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  category: string;
  limitAmount: number;
  monthYear: string; // "YYYY-MM"
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentSaved: number;
  targetDate: string; // "YYYY-MM-DD"
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface FirebaseConfigDetails {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId?: string;
}

export interface AppState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  isFirebaseConnected: boolean;
  firebaseConfig: FirebaseConfigDetails | null;
  loading: boolean;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
