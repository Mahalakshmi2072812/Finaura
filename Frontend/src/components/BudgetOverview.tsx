import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  IndianRupee, 
  AlertTriangle, 
  TrendingDown, 
  Sparkles, 
  Bookmark, 
  Tags,
  CalendarCheck,
  Edit2,
  X
} from 'lucide-react';
import { Budget, Transaction } from '../types';
import { SoftCard } from './SoftCard';
import { dataEngine } from '../firebase';

interface BudgetOverviewProps {
  budgets: Budget[];
  transactions: Transaction[];
  onRefresh: () => void;
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const CATEGORIES = [
  'Food',
  'Housing',
  'Transport',
  'Shopping',
  'Utilities',
  'Entertainment',
  'Health',
  'Education',
  'Miscellaneous'
];

export const BudgetOverview: React.FC<BudgetOverviewProps> = ({
  budgets,
  transactions,
  onRefresh,
  showToast
}) => {
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().substring(0, 7)); // "YYYY-MM"
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [limitAmount, setLimitAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Custom states for editing and elegant inline confirmation
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filter budgets for selected month
  const activeBudgets = budgets.filter(b => b.monthYear === selectedMonth);

  // Aggregate expenses for corresponding category and month
  const calculateSpent = (catName: string): number => {
    return transactions
      .filter(tx => 
        tx.type === 'expense' && 
        tx.category === catName && 
        tx.date.startsWith(selectedMonth)
      )
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedLimit = parseFloat(limitAmount);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      setError('Please provide a valid budget limit greater than zero.');
      return;
    }

    setLoading(true);
    try {
      if (editingBudget) {
        await dataEngine.updateBudget(editingBudget.id, {
          category,
          limitAmount: parsedLimit,
          monthYear: selectedMonth
        });
        setEditingBudget(null);
        if (showToast) showToast('Budget updated successfully!', 'success');
      } else {
        await dataEngine.addBudget({
          category,
          limitAmount: parsedLimit,
          monthYear: selectedMonth
        });
        if (showToast) showToast('Budget added successfully!', 'success');
      }
      setLimitAmount('');
      onRefresh();
    } catch (err: any) {
      setError(err.message || 'Failed to save budget target.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setCategory(budget.category);
    setLimitAmount(budget.limitAmount.toString());
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingBudget(null);
    setLimitAmount('');
    setError(null);
  };

  const handleDeleteBudget = async (id: string) => {
    try {
      await dataEngine.deleteBudget(id);
      setConfirmDeleteId(null);
      onRefresh();
      if (showToast) showToast('Budget limit removed.', 'info');
    } catch (err) {
      console.error('Failed to delete budget', err);
    }
  };

  return (
    <div id="budgets-panel" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-sans font-bold text-brand-heading flex items-center gap-2">
            <Tags className="h-5 w-5 text-brand-primary" />
            <span>Monthly Category Budgets</span>
          </h2>
          <p className="text-brand-subtext text-xs font-sans">
            Set and manage spending limits for each category to keep your expenses under control.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2 bg-brand-sage-light/25 border border-brand-border p-1.5 rounded-2xl shadow-sm max-w-xs">
          <CalendarCheck className="h-4 w-4 text-brand-subtext ml-2" />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              // reset edit mode if month changes
              handleCancelEdit();
            }}
            className="bg-transparent border-none text-brand-text font-sans text-xs font-semibold focus:outline-none pr-2 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Create / Edit Budget Form */}
        <div className="lg:col-span-1">
          <SoftCard id="budget-creator-card" variant="elevated" className="h-full border-brand-border/80">
            <h3 className="text-base font-sans font-bold text-brand-heading mb-4 flex items-center gap-2">
              <Bookmark className="h-4.5 w-4.5 text-brand-primary" />
              <span>{editingBudget ? 'Edit Limit Target' : 'Set Limit'}</span>
            </h3>

            <form onSubmit={handleSetBudget} className="space-y-4">
              {error && (
                <div className="p-3 bg-brand-rose-light/50 border border-brand-rose-light text-brand-clay rounded-xl text-[11px]">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-sans font-semibold text-brand-subtext uppercase tracking-wider ml-1">Category</label>
                <select
                  id="budget-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 bg-brand-sage-light/10 border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans font-semibold text-brand-subtext uppercase tracking-wider ml-1">Monthly Limit Amount</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-3.5 text-brand-subtext">
                    <IndianRupee className="h-3.5 w-3.5" />
                  </div>
                  <input
                    id="budget-limit-input"
                    type="number"
                    required
                    placeholder="0.00"
                    value={limitAmount}
                    onChange={(e) => setLimitAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 bg-brand-sage-light/10 border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {editingBudget && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 py-2.5 bg-brand-sage-light/25 hover:bg-brand-sage-light/40 text-brand-subtext text-xs font-sans font-semibold rounded-xl transition"
                  >
                    Cancel
                  </button>
                )}
                <button
                  id="save-budget-btn"
                  type="submit"
                  className="flex-1 bg-brand-primary hover:bg-brand-primary-hover text-white py-2.5 rounded-xl text-xs font-sans font-semibold transition shadow-sm hover:shadow flex items-center justify-center gap-1.5 h-10"
                >
                  {loading ? (
                    <span className="inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : editingBudget ? (
                    <>
                      <Edit2 className="h-4 w-4" />
                      <span>Update Budget</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Save Budget</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Informational Tip */}
            <div className="mt-6 p-4 bg-brand-sage-light/10 rounded-2xl border border-brand-border/40">
              <span className="text-[10px] font-sans font-bold text-brand-primary uppercase tracking-widest block mb-1">
                How budgets work
              </span>
              <p className="text-brand-subtext text-[11px] leading-relaxed">
                We automatically update your budget meters as you log expenses for this month, helping you stay within your limits.
              </p>
            </div>
          </SoftCard>
        </div>

        {/* Right Columns: Active Budgets Tracker */}
        <div className="lg:col-span-2 space-y-4">
          {activeBudgets.length === 0 ? (
            <SoftCard variant="flat" className="flex flex-col items-center justify-center py-16 text-center border-brand-border/40">
              <div className="p-4 bg-brand-sage-light text-brand-primary rounded-3xl mb-4">
                <TrendingDown className="h-8 w-8" />
              </div>
              <p className="text-brand-text font-sans font-semibold text-sm">
                No active category budgets for {selectedMonth}
              </p>
              <p className="text-brand-subtext text-xs max-w-sm mt-1">
                Set limits for food, shopping, utilities, or other categories on the left to track progress here.
              </p>
            </SoftCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeBudgets.map((budget) => {
                const spent = calculateSpent(budget.category);
                const percentage = Math.min((spent / budget.limitAmount) * 100, 100);
                const isOverBudget = spent > budget.limitAmount;
                const isCritical = spent >= budget.limitAmount * 0.8;

                // Color schemes based on thresholds
                const getThemeColors = () => {
                  if (isOverBudget) return {
                    card: 'warning',
                    text: 'text-brand-clay',
                    barBg: 'bg-brand-rose-light/50',
                    barFill: 'bg-brand-clay'
                  };
                  if (isCritical) return {
                    card: 'elevated',
                    text: 'text-brand-ocher',
                    barBg: 'bg-brand-clay-bg',
                    barFill: 'bg-brand-ocher'
                  };
                  return {
                    card: 'elevated',
                    text: 'text-brand-primary',
                    barBg: 'bg-brand-sage-light/45',
                    barFill: 'bg-brand-primary'
                  };
                };

                const colors = getThemeColors();
                const isConfirmingDelete = confirmDeleteId === budget.id;

                return (
                  <SoftCard 
                    id={`budget-item-${budget.id}`}
                    key={budget.id} 
                    variant={colors.card as any}
                    className="relative overflow-hidden group py-6 px-6 border-brand-border/80"
                  >
                    {isConfirmingDelete ? (
                      <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 p-4 flex flex-col items-center justify-center text-center animate-in fade-in duration-200">
                        <p className="text-xs font-sans font-bold text-slate-700 mb-3">Delete this category limit?</p>
                        <div className="flex gap-2 w-full max-w-[180px]">
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="flex-1 py-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-bold"
                          >
                            No
                          </button>
                          <button
                            onClick={() => handleDeleteBudget(budget.id)}
                            className="flex-1 py-1 px-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-[10px] font-bold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[11px] font-bold text-brand-subtext uppercase tracking-widest">
                          Category Budget
                        </span>
                        <h4 className="text-lg font-sans font-bold text-brand-heading mt-0.5">
                          {budget.category}
                        </h4>
                      </div>

                      <div className="absolute top-4 right-4 flex items-center gap-1 group-hover:opacity-100 md:opacity-0 transition-opacity">
                        <button
                          onClick={() => handleStartEdit(budget)}
                          className="p-1 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-primary rounded-lg transition"
                          title="Edit target limit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(budget.id)}
                          className="p-1 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-clay rounded-lg transition"
                          title="Delete budget limit"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress details */}
                    <div className="flex items-baseline justify-between font-mono mt-4 mb-2">
                      <div className="text-xs">
                        <span className="font-bold text-brand-text">₹{spent.toFixed(2)}</span>
                        <span className="text-brand-subtext"> / ₹{budget.limitAmount.toFixed(0)}</span>
                      </div>
                      <span className={`text-xs font-bold ${colors.text}`}>
                        {((spent / budget.limitAmount) * 100).toFixed(0)}%
                      </span>
                    </div>

                    {/* Gauge track */}
                    <div className={`h-2 w-full ${colors.barBg} rounded-full overflow-hidden`}>
                      <div 
                        className={`h-full ${colors.barFill} rounded-full transition-all duration-500`} 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    {isOverBudget && (
                      <div className="mt-3 flex items-center gap-1 text-[10px] text-brand-clay font-sans font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>Budget allowance exceeded!</span>
                      </div>
                    )}
                  </SoftCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
