import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  IndianRupee, 
  LogOut, 
  ArrowRightLeft, 
  Tags, 
  PiggyBank, 
  PieChart, 
  User, 
  Calendar,
  AlertTriangle,
  LayoutGrid,
  Clock,
  Sparkles
} from 'lucide-react';
import { dataEngine, subscribeToCollection } from './firebase';
import { Transaction, Budget, SavingsGoal, UserProfile } from './types';
import { SoftCard } from './components/SoftCard';
import { TransactionForm } from './components/TransactionForm';
import { BudgetOverview } from './components/BudgetOverview';
import { TransactionList } from './components/TransactionList';
import { SavingsGoalTracker } from './components/SavingsGoalTracker';
import { VisualInsights } from './components/VisualInsights';
import { AuthScreen } from './components/AuthScreen';
import { CalculationScratchpad } from './components/CalculationScratchpad';

type ActiveTab = 'dashboard' | 'logs' | 'budgets' | 'goals' | 'insights';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Custom toast list mechanism
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const isFirebaseConnected = !dataEngine.isUsingMock();

  useEffect(() => {
    // Standard initialization: subscribe to our reactive dual data engine
    const unsubUser = subscribeToCollection('user', (data) => {
      setUser(data);
    });

    const unsubTx = subscribeToCollection('transactions', (data) => {
      setTransactions(data || []);
    });

    const unsubBudgets = subscribeToCollection('budgets', (data) => {
      setBudgets(data || []);
    });

    const unsubGoals = subscribeToCollection('goals', (data) => {
      setSavingsGoals(data || []);
    });

    // Soft loading trigger
    const bootTimer = setTimeout(() => {
      setLoading(false);
    }, 600);

    return () => {
      unsubUser();
      unsubTx();
      unsubBudgets();
      unsubGoals();
      clearTimeout(bootTimer);
    };
  }, []);

  const handleRefreshData = () => {
    // Force reactive updates
    setTransactions([...dataEngine.getTransactions()]);
    setBudgets([...dataEngine.getBudgets()]);
    setSavingsGoals([...dataEngine.getGoals()]);
  };

  const handleLogOut = async () => {
    await dataEngine.logOut();
    setUser(null);
    setTransactions([]);
    setBudgets([]);
    setSavingsGoals([]);
    showToast('Securely signed out of Finaura. Session cleared.', 'success');
  };

  const openEditForm = (tx: Transaction) => {
    setEditTarget(tx);
    setIsFormOpen(true);
  };

  const openCreateForm = () => {
    setEditTarget(null);
    setIsFormOpen(true);
  };

  // --- Dynamic Dashboard Cockpit Metrics (Current Month) ---
  const activeMonth = new Date().toISOString().substring(0, 7); // "YYYY-MM"

  // Overall Totals (All transactions historical)
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netBalance = totalIncome - totalExpense;

  // Monthly Expenses (Active calendar month)
  const monthlyExpenseTotal = transactions
    .filter(tx => tx.type === 'expense' && tx.date.startsWith(activeMonth))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const monthlyIncomeTotal = transactions
    .filter(tx => tx.type === 'income' && tx.date.startsWith(activeMonth))
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Total allocated monthly budget vs spent
  const activeBudgets = budgets.filter(b => b.monthYear === activeMonth);
  const totalBudgetLimit = activeBudgets.reduce((sum, b) => sum + b.limitAmount, 0);

  const spentOnBudgetCategories = activeBudgets.reduce((sum, b) => {
    const catSpent = transactions
      .filter(tx => tx.type === 'expense' && tx.category === b.category && tx.date.startsWith(activeMonth))
      .reduce((s, tx) => s + tx.amount, 0);
    return sum + catSpent;
  }, 0);

  const budgetRatio = totalBudgetLimit > 0 ? (spentOnBudgetCategories / totalBudgetLimit) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f6f4] flex flex-col justify-center items-center">
        <div className="relative flex items-center justify-center p-6 bg-white border border-[#cfcabe]/40 rounded-3xl animate-pulse shadow-md">
          <TrendingUp className="h-10 w-10 text-[#8fa892] animate-bounce" />
        </div>
        <p className="font-sans font-bold text-slate-800 text-base mt-4 tracking-wide animate-pulse">
          Loading Finaura Finance...
        </p>
        <p className="text-slate-400 font-sans text-xs mt-1">Starting the dashboard...</p>
      </div>
    );
  }

  // If user is absent, show Auth Panel
  if (!user) {
    return (
      <AuthScreen 
        onSuccess={() => handleRefreshData()} 
        onOpenConfig={() => {}}
        isFirebaseConnected={true}
        showToast={showToast}
      />
    );
  }

  // Extract first letter of name for letter avatar
  const firstLetter = (user.displayName || user.email || 'U')[0].toUpperCase();

  return (
    <div className="min-h-screen bg-[#f8faf9] text-slate-700 flex flex-col font-sans transition-all">
      {/* Decorative Pastel Background Circles */}
      <div className="absolute top-0 right-0 w-[50rem] h-[50rem] bg-gradient-to-br from-[#8fa892]/5 via-[#a6bbb0]/5 to-transparent rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 w-[30rem] h-[25rem] bg-gradient-to-tr from-[#cfcabe]/5 to-transparent rounded-full pointer-events-none -z-10" />

      {/* Primary Navigation Top Rail */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#e6ebe6] px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-[#8fa892]/10 text-[#8fa892] rounded-2xl border border-[#8fa892]/20 shadow-sm">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-sans font-bold text-slate-800 tracking-tight flex items-center gap-1.5 leading-none">
              <span>Finaura</span>
              <span className="text-[10px] bg-[#8fa892]/15 text-[#6c866f] px-2 py-0.5 rounded-full font-sans font-bold uppercase tracking-wider">
                Finance
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium font-sans mt-0.5">Track Income, Expenses & Budgets</p>
          </div>
        </div>

        {/* Configurations & Profile Actions */}
        <div className="flex items-center gap-4">
          {/* User profile with custom Capitalized First Letter indicator */}
          <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
            <div className="h-9 w-9 bg-gradient-to-br from-[#8fa892] to-[#a6bbb0] text-slate-800 font-sans font-bold text-sm tracking-wider rounded-xl flex items-center justify-center border border-[#cfcabe]/40 shrink-0 select-none shadow-xs">
              {firstLetter}
            </div>
            
            <div className="hidden md:block text-left leading-none">
              <p className="text-xs font-bold text-slate-800">{user.displayName || 'Authorized User'}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{user.email}</p>
            </div>
            <button
              onClick={handleLogOut}
              className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-xl transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Primary Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 space-y-8">
        
        {/* Dynamic Nav Tabs without emojis */}
        <div id="navigation-tabs" className="flex items-center gap-2 bg-[#e9efe9]/40 border border-[#b5c7b9]/30 p-1.5 rounded-2xl w-max max-w-full overflow-x-auto shadow-inner">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-bold shrink-0 transition-all duration-300 cursor-pointer ${
              activeTab === 'dashboard' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>
          
          <button
            id="tab-logs"
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-bold shrink-0 transition-all duration-300 cursor-pointer ${
              activeTab === 'logs' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            <span>Transactions</span>
          </button>

          <button
            id="tab-budgets"
            onClick={() => setActiveTab('budgets')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-bold shrink-0 transition-all duration-300 cursor-pointer ${
                activeTab === 'budgets' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Tags className="h-3.5 w-3.5" />
            <span>Monthly Budgets</span>
          </button>

          <button
            id="tab-goals"
            onClick={() => setActiveTab('goals')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-bold shrink-0 transition-all duration-300 cursor-pointer ${
              activeTab === 'goals' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <PiggyBank className="h-3.5 w-3.5" />
            <span>Savings Goals</span>
          </button>

          <button
            id="tab-insights"
            onClick={() => setActiveTab('insights')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-bold shrink-0 transition-all duration-300 cursor-pointer ${
                activeTab === 'insights' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <PieChart className="h-3.5 w-3.5" />
            <span>Spending Analysis</span>
          </button>
        </div>

        {/* Cockpit Overview Panel */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Soft UI Wealth Grid Metrics in Rupees */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <SoftCard variant="gradient-pastel" className="relative overflow-hidden group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest block">
                      Total Balance
                    </span>
                    <h3 className="text-3xl font-sans font-black tracking-tight text-[#2b3a2f] mt-1">
                      ₹{netBalance.toFixed(2)}
                    </h3>
                  </div>
                  <div className="p-3 bg-white/80 shadow-sm rounded-2xl text-[#8fa892]">
                    <IndianRupee className="h-5 w-5" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-2">
                  Total integrated balance left after all expenses.
                </p>
              </SoftCard>

              <SoftCard variant="success" className="relative overflow-hidden">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest block">
                      Total Income ({activeMonth})
                    </span>
                    <h3 className="text-3xl font-sans font-black tracking-tight text-emerald-950 mt-1">
                      +₹{monthlyIncomeTotal.toFixed(2)}
                    </h3>
                  </div>
                  <div className="p-3 bg-white/80 shadow-sm rounded-2xl text-emerald-500">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-2">
                  All income logged during this month.
                </p>
              </SoftCard>

              <SoftCard variant="elevated" className="relative overflow-hidden border-[#e6ebe6]">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest block">
                      Total Expenses ({activeMonth})
                    </span>
                    <h3 className="text-3xl font-sans font-black tracking-tight text-rose-955 mt-1">
                      -₹{monthlyExpenseTotal.toFixed(2)}
                    </h3>
                  </div>
                  <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl shadow-xs border border-rose-100/50">
                    <TrendingDown className="h-5 w-5" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 font-sans mt-2">
                  All expenses logged during this month.
                </p>
              </SoftCard>

            </div>

            {/* Middle Dashboard Cockpit Layout: Add Trigger + Recent Table + Category Gauge */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Cockpit: Create Logs + Quick Budgets ratio + Calculation Scratchpad */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Logging Launcher Card */}
                <SoftCard variant="elevated" className="flex flex-col justify-between py-6 px-6 h-48 border-[#e6ebe6]">
                  <div>
                    <h4 className="text-base font-sans font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[#8fa892] animate-pulse" />
                      <span>Log a Transaction</span>
                    </h4>
                    <p className="text-xs text-slate-400 font-sans mt-1">
                      Add a new expense or income details to your profile instantly.
                    </p>
                  </div>

                  <button
                    id="trigger-log-form-btn"
                    onClick={openCreateForm}
                    className="w-full bg-[#3d4b41] hover:bg-[#323d35] text-white py-3 px-4 rounded-xl text-xs font-sans font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Transaction</span>
                  </button>
                </SoftCard>

                {/* Overall Month Limit consumption card */}
                {totalBudgetLimit > 0 && (
                  <SoftCard variant="elevated" className="py-6 px-6 border-[#e6ebe6]">
                    <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest block">
                      Monthly Budget Spent
                    </span>
                    <div className="flex items-baseline justify-between font-mono mt-3 mb-1.5">
                      <span className="text-xs text-slate-700">
                        <strong>₹{spentOnBudgetCategories.toFixed(0)}</strong> spent out of ₹{totalBudgetLimit.toFixed(0)}
                      </span>
                      <span className="text-xs font-bold text-[#8fa892]">
                        {budgetRatio.toFixed(0)}%
                      </span>
                    </div>

                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          spentOnBudgetCategories > totalBudgetLimit 
                            ? 'bg-rose-500' 
                            : spentOnBudgetCategories >= totalBudgetLimit * 0.8 
                            ? 'bg-amber-500' 
                            : 'bg-[#8fa892]'
                        }`} 
                        style={{ width: `${Math.min(budgetRatio, 100)}%` }}
                      />
                    </div>
                    {spentOnBudgetCategories > totalBudgetLimit && (
                      <div className="mt-3 flex items-center gap-1 text-[10px] text-rose-500 font-sans font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Budget limit exceeded!</span>
                      </div>
                    )}
                  </SoftCard>
                )}

                {/* Sandbox Calculation Scratchpad (Independent of DB balance) */}
                <CalculationScratchpad />

              </div>

              {/* Right Cockpit: Recent Transactions Mini table */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-sans font-bold text-slate-800 flex items-center gap-2">
                    <Clock className="h-4.5 w-4.5 text-[#8fa892]" />
                    <span>Recent Transactions</span>
                  </h4>
                  <button
                    onClick={() => setActiveTab('logs')}
                    className="text-xs text-[#8fa892] hover:text-[#6c866f] font-sans font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>View All Transactions</span>
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                  </button>
                </div>

                <SoftCard variant="elevated" className="p-0 border-[#e6ebe6] shadow-xs">
                  {transactions.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-sans">
                      No transactions found. Click Add Transaction to start tracking.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#e6ebe6]">
                      {transactions.slice(0, 4).map((tx) => {
                        const isExpense = tx.type === 'expense';
                        return (
                          <div 
                            key={tx.id} 
                            className="flex items-center justify-between p-4 px-6 hover:bg-[#8fa892]/5 transition"
                          >
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-xl text-xs font-semibold shrink-0 ${
                                isExpense ? 'bg-rose-50/80 text-rose-500' : 'bg-emerald-50/80 text-emerald-500'
                              }`}>
                                {isExpense ? 'Expense' : 'Income'}
                              </div>
                              <div>
                                <p className="text-sm font-sans font-bold text-slate-700">{tx.title}</p>
                                <span className="text-[10px] text-slate-400 block font-sans mt-0.5">{tx.category} • {tx.date}</span>
                              </div>
                            </div>
                            <span className={`font-mono text-sm font-bold ${isExpense ? 'text-rose-500' : 'text-emerald-500'}`}>
                              {isExpense ? '-' : '+'} ₹{tx.amount.toFixed(2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </SoftCard>
              </div>

            </div>
          </div>
        )}

        {/* Tab logs view */}
        {activeTab === 'logs' && (
          <div className="animate-in fade-in duration-300">
            <TransactionList 
              transactions={transactions} 
              onEdit={openEditForm} 
              onRefresh={handleRefreshData}
            />
          </div>
        )}

        {/* Tab budgets view */}
        {activeTab === 'budgets' && (
          <div className="animate-in fade-in duration-300">
            <BudgetOverview 
              budgets={budgets} 
              transactions={transactions}
              onRefresh={handleRefreshData}
              showToast={showToast}
            />
          </div>
        )}

        {/* Tab goals view */}
        {activeTab === 'goals' && (
          <div className="animate-in fade-in duration-300">
            <SavingsGoalTracker 
              goals={goals} 
              onRefresh={handleRefreshData}
            />
          </div>
        )}

        {/* Tab insights view */}
        {activeTab === 'insights' && (
          <div className="animate-in fade-in duration-300">
            <VisualInsights 
              transactions={transactions} 
              budgets={budgets}
            />
          </div>
        )}

      </main>

      {/* Shared Footer Credit Line */}
      <footer className="mt-auto border-t border-[#e6ebe6] bg-white py-6 text-center text-xs text-slate-400 font-sans tracking-wide">
        Finaura - Personal Finance Tracker. Manage your expenses & budgets easily.
      </footer>

      {/* Floating modals */}
      {isFormOpen && (
        <TransactionForm 
          transactionToEdit={editTarget} 
          onClose={() => setIsFormOpen(false)} 
          onSuccess={handleRefreshData} 
          showToast={showToast}
        />
      )}

      {/* Toast Notification Container Overlay */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-2xl shadow-lg border text-xs font-sans font-bold flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-300 ${
              toast.type === 'success' 
                ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                : toast.type === 'error' 
                ? 'bg-rose-50 border-rose-100 text-rose-800' 
                : 'bg-blue-50 border-blue-100 text-blue-800'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
