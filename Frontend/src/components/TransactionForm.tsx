import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  IndianRupee, 
  ArrowRightLeft, 
  Check, 
  Plus, 
  Tag, 
  Edit3,
  TrendingDown,
  TrendingUp,
  FileText
} from 'lucide-react';
import { Transaction, TransactionType } from '../types';
import { SoftCard } from './SoftCard';
import { dataEngine } from '../firebase';

interface TransactionFormProps {
  transactionToEdit?: Transaction | null;
  onClose: () => void;
  onSuccess: () => void;
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const EXPENSE_CATEGORIES = [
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

const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Gifts',
  'Other Income'
];

export const TransactionForm: React.FC<TransactionFormProps> = ({
  transactionToEdit,
  onClose,
  onSuccess,
  showToast
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  
  // Fully loaded current date configured to browser's local timezone
  const [date, setDate] = useState(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type);
      setTitle(transactionToEdit.title);
      setAmount(transactionToEdit.amount.toString());
      setDate(transactionToEdit.date);

      const isDefault = transactionToEdit.type === 'expense' 
        ? EXPENSE_CATEGORIES.includes(transactionToEdit.category)
        : INCOME_CATEGORIES.includes(transactionToEdit.category);

      if (transactionToEdit.type === 'expense' && !isDefault) {
        setCategory('Miscellaneous');
        setCustomCategory(transactionToEdit.category);
      } else {
        setCategory(transactionToEdit.category);
        setCustomCategory('');
      }
    } else {
      setCategory(type === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
      setCustomCategory('');
    }
  }, [transactionToEdit]);

  // Handle changing type
  useEffect(() => {
    if (!transactionToEdit) {
      setCategory(type === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
      setCustomCategory('');
    }
  }, [type, transactionToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = parseFloat(amount);
    if (!title.trim()) {
      setError('Please provide a short description or merchant name.');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please provide a valid cash amount greater than zero.');
      return;
    }
    if (!category) {
      setError('Please assign a spend category.');
      return;
    }

    const finalCategory = (category === 'Miscellaneous' && customCategory.trim())
      ? customCategory.trim()
      : category;

    if (category === 'Miscellaneous' && !customCategory.trim()) {
      setError('Please type a custom name for your miscellaneous category.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        amount: parsedAmount,
        type,
        category: finalCategory,
        date
      };

      if (transactionToEdit) {
        await dataEngine.updateTransaction(transactionToEdit.id, payload);
        if (showToast) showToast('Transaction updated successfully!', 'success');
      } else {
        await dataEngine.addTransaction(payload);
        if (showToast) showToast('Transaction saved successfully!', 'success');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save transaction record.');
    } finally {
      setLoading(false);
    }
  };

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Soft Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-brand-bg/40 backdrop-blur-md transition-all duration-300"
      />

      {/* Floating Panel (Soft UI rounded) */}
      <div className="relative w-full max-w-md z-10 transform transition-all animate-in fade-in zoom-in-95 duration-200">
        <SoftCard id="transaction-form-card" variant="elevated" className="shadow-sm border-brand-border">
          
          {/* Form Header */}
          <div className="flex justify-between items-center border-b border-brand-border pb-4 mb-6">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-2xl ${type === 'expense' ? 'bg-brand-rose-light text-brand-clay font-medium' : 'bg-brand-sage-light text-brand-primary font-medium'}`}>
                <ArrowRightLeft className="h-4 w-4" />
              </div>
              <h3 id="form-title" className="text-lg font-sans font-bold text-brand-heading">
                {transactionToEdit ? 'Edit Transaction' : 'Log Transaction'}
              </h3>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-heading rounded-xl transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-brand-rose-light/50 border border-brand-rose-light text-brand-clay rounded-2xl text-xs">
                {error}
              </div>
            )}

            {/* Income / Expense Toggle */}
            <div className="space-y-1">
              <label className="text-xs font-sans font-semibold text-brand-subtext">Class Type</label>
              <div className="flex bg-brand-sage-light/25 border border-brand-border p-1.5 rounded-2xl gap-1">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`flex-1 py-2 text-xs font-sans font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    type === 'expense' 
                      ? 'bg-white text-brand-clay shadow-sm' 
                      : 'text-brand-subtext hover:text-brand-text'
                  }`}
                >
                  <TrendingDown className="h-3.5 w-3.5 text-brand-clay shrink-0" />
                  <span>Expense Outflow</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`flex-1 py-2 text-xs font-sans font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    type === 'income' 
                      ? 'bg-white text-brand-primary shadow-sm' 
                      : 'text-brand-subtext hover:text-brand-text'
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5 text-brand-primary shrink-0" />
                  <span>Income Inflow</span>
                </button>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-xs font-sans font-semibold text-brand-subtext ml-1">Merchant / Source</label>
              <input
                id="tx-title-input"
                type="text"
                required
                placeholder="e.g. Shopping Mall, Electricity, Job Salary"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-brand-sage-light/10 border border-brand-border rounded-2xl text-sm font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm"
              />
            </div>

            {/* Amount */}
            <div className="space-y-1">
              <label className="text-xs font-sans font-semibold text-brand-subtext ml-1">Cash Amount</label>
              <div className="relative">
                <div className="absolute left-4 top-3.5 text-brand-subtext">
                  <IndianRupee className="h-4 w-4" />
                </div>
                <input
                  id="tx-amount-input"
                  type="number"
                  step="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-brand-sage-light/10 border border-brand-border rounded-2xl text-sm font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm font-mono"
                />
              </div>
            </div>

            {/* Category / Dropdown */}
            <div className="space-y-1 col-span-1">
              <label className="text-xs font-sans font-semibold text-brand-subtext ml-1">Category</label>
              <div className="relative">
                <div className="absolute left-4 top-3.5 text-brand-subtext">
                  <Tag className="h-4 w-4" />
                </div>
                <select
                  id="tx-category-select"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (e.target.value !== 'Miscellaneous') {
                      setCustomCategory('');
                    }
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-brand-sage-light/10 border border-brand-border rounded-2xl text-sm font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm appearance-none cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-brand-subtext">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Extra type-in field if select is Miscellaneous */}
            {category === 'Miscellaneous' && (
              <div className="space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                <label className="text-xs font-sans font-semibold text-brand-primary flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Type Custom Category Name</span>
                </label>
                <input
                  id="tx-custom-category-input"
                  type="text"
                  required
                  placeholder="e.g. Laundry, Pet Care, Subscription"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-4 py-2.5 bg-brand-sage-light/25 border border-brand-primary/40 rounded-2xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-inner"
                />
              </div>
            )}

            {/* Date */}
            <div className="space-y-1">
              <label className="text-xs font-sans font-semibold text-brand-subtext ml-1">Transaction Date</label>
              <div className="relative">
                <div className="absolute left-4 top-3.5 text-brand-subtext">
                  <Calendar className="h-4 w-4" />
                </div>
                <input
                  id="tx-date-input"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-brand-sage-light/10 border border-brand-border rounded-2xl text-sm font-sans text-brand-text focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-brand-border flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 bg-brand-sage-light/35 hover:bg-brand-sage-light/60 text-brand-subtext hover:text-brand-text rounded-2xl text-xs font-sans font-semibold transition"
              >
                Cancel
              </button>
              <button
                id="tx-submit-button"
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-brand-primary hover:bg-brand-primary-hover text-white rounded-2xl text-xs font-sans font-semibold transition shadow-sm hover:shadow flex items-center justify-center gap-1.5 disabled:opacity-50 h-[44px]"
              >
                {loading ? (
                  <span className="inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : transactionToEdit ? (
                  <>
                    <Edit3 className="h-4 w-4" />
                    <span>Apply Changes</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Log Entry</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </SoftCard>
      </div>
    </div>
  );
};
