import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Edit3, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Tag, 
  Calendar,
  Filter,
  IndianRupee,
  X,
  Check
} from 'lucide-react';
import { Transaction } from '../types';
import { SoftCard } from './SoftCard';
import { dataEngine } from '../firebase';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (tx: Transaction) => void;
  onRefresh: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onEdit,
  onRefresh
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMonthYear, setFilterMonthYear] = useState<string>('all'); // "YYYY-MM" or "all"

  // Custom confirmation state for sandboxed iframe-friendly deleting
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    try {
      await dataEngine.deleteTransaction(id);
      setConfirmDeleteId(null);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete transaction', err);
    }
  };

  const getUniqueCategories = () => {
    const list = transactions.map(t => t.category);
    return ['all', ...Array.from(new Set(list))];
  };

  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.title.toLowerCase().includes(search.toLowerCase()) || 
                          tx.category.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || tx.type === filterType;
    const matchesCategory = filterCategory === 'all' || tx.category === filterCategory;
    const matchesMonthYear = filterMonthYear === 'all' || tx.date.startsWith(filterMonthYear);
    
    return matchesSearch && matchesType && matchesCategory && matchesMonthYear;
  });

  return (
    <div id="transactions-panel" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-sans font-bold text-brand-heading flex items-center gap-2">
            <IndianRupee className="h-5.5 w-5.5 text-brand-primary" />
            <span>Interactive Ledger Logs</span>
          </h2>
          <p className="text-brand-subtext text-xs font-sans">
            Full audit log of active cash inflows and structured outgoing expenses.
          </p>
        </div>

        {/* Dynamic Search / Filtering Panel */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-brand-subtext" />
            <input
              type="text"
              placeholder="Search keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-brand-sage-light/25 border border-brand-border rounded-2xl text-xs font-sans focus:outline-none focus:border-brand-primary focus:bg-white transition-all shadow-sm placeholder:text-brand-subtext text-brand-text"
            />
          </div>

          <div className="flex items-center gap-2 bg-brand-sage-light/25 border border-brand-border p-1 rounded-2xl">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-xs font-sans font-bold rounded-xl transition-all ${
                filterType === 'all' ? 'bg-white text-brand-heading shadow-sm' : 'text-brand-subtext hover:text-brand-text'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={`px-3 py-1.5 text-xs font-sans font-bold rounded-xl transition-all ${
                filterType === 'income' ? 'bg-white text-brand-primary shadow-sm' : 'text-brand-subtext hover:text-brand-primary'
              }`}
            >
              In
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={`px-3 py-1.5 text-xs font-sans font-bold rounded-xl transition-all ${
                filterType === 'expense' ? 'bg-white text-brand-clay shadow-sm' : 'text-brand-subtext hover:text-brand-clay'
              }`}
            >
              Out
            </button>
          </div>

          {/* Month wise Check/Filter */}
          <div className="flex items-center gap-1.5 bg-brand-sage-light/25 border border-brand-border px-3 py-1.5 rounded-2xl">
            <Calendar className="h-3.5 w-3.5 text-brand-subtext" />
            <input 
              type="month"
              value={filterMonthYear === 'all' ? '' : filterMonthYear}
              onChange={(e) => setFilterMonthYear(e.target.value || 'all')}
              className="bg-transparent border-none text-xs text-brand-text font-sans font-bold focus:outline-none cursor-pointer w-[105px]"
              title="Filter by month"
            />
            {filterMonthYear !== 'all' && (
              <button 
                onClick={() => setFilterMonthYear('all')} 
                className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 px-1 py-0.5 rounded font-bold transition ml-1"
                title="Clear Month"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-brand-sage-light/25 border border-brand-border px-3 py-1.5 rounded-2xl">
            <Filter className="h-3.5 w-3.5 text-brand-subtext" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-transparent border-none text-xs text-brand-text font-sans font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">Any Category</option>
              {getUniqueCategories().filter(c => c !== 'all').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <SoftCard variant="elevated" className="overflow-x-auto p-0 min-h-[300px] border-brand-border/80">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <div className="p-4 bg-brand-sage-light/30 text-brand-subtext rounded-3xl mb-4 border border-brand-border/40">
              <Search className="h-8 w-8" />
            </div>
            <p className="text-brand-text font-sans font-semibold text-sm">
              No transactions match filters
            </p>
            <p className="text-brand-subtext text-xs mt-1">
              Refine your searches or log standard financial transfers to populate this list.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-sage-light/10 text-[10px] font-sans font-bold text-brand-subtext uppercase tracking-widest">
                <th className="py-4 px-6">Source / Merchant</th>
                <th className="py-4 px-6 hidden sm:table-cell">Category</th>
                <th className="py-4 px-6 hidden md:table-cell">Date</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6 text-center">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {filteredTransactions.map((tx) => {
                const isExpense = tx.type === 'expense';
                const isConfirmingDelete = confirmDeleteId === tx.id;
                
                return (
                  <tr 
                    id={`tx-row-${tx.id}`}
                    key={tx.id} 
                    className="group hover:bg-brand-sage-light/10 transition duration-200"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {/* Circular Pastel Accent Icon */}
                        <div className={`p-2.5 rounded-2xl hidden sm:flex shrink-0 ${
                          isExpense ? 'bg-brand-rose-light text-brand-clay' : 'bg-brand-sage-light text-brand-primary'
                        }`}>
                          {isExpense ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="font-sans font-bold text-brand-text text-sm">
                            {tx.title}
                          </p>
                          <span className="sm:hidden text-[10px] font-sans text-brand-subtext font-semibold bg-brand-sage-light/30 py-0.5 px-2 rounded-full mt-0.5 inline-block">
                            {tx.category}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 hidden sm:table-cell">
                      <div className="flex items-center gap-1.5 text-xs text-brand-text font-sans font-medium">
                        <Tag className="h-3.5 w-3.5 text-brand-subtext" />
                        <span>{tx.category}</span>
                      </div>
                    </td>

                    <td className="py-4 px-6 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-xs text-brand-text font-sans font-medium">
                        <Calendar className="h-3.5 w-3.5 text-brand-subtext" />
                        <span>{tx.date}</span>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <span className={`font-mono text-sm font-bold ${
                        isExpense ? 'text-brand-clay' : 'text-brand-primary'
                      }`}>
                        {isExpense ? '-' : '+'} ₹{tx.amount.toFixed(2)}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-center relative">
                      {isConfirmingDelete ? (
                        <div className="flex items-center justify-center gap-1 bg-white/95 backdrop-blur-sm shadow border border-brand-border px-2 py-1 rounded-xl animate-in fade-in duration-200">
                          <span className="text-[10px] font-bold text-brand-clay mr-1">Delete?</span>
                          <button
                            onClick={() => handleDelete(tx.id)}
                            className="bg-rose-500 hover:bg-rose-600 text-white rounded p-1 transition"
                            title="Confirm Delete"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="bg-slate-200 hover:bg-slate-300 text-slate-600 rounded p-1 transition"
                            title="Cancel"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEdit(tx)}
                            className="p-1.5 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-primary rounded-lg transition"
                            title="Edit log details"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(tx.id)}
                            className="p-1.5 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-clay rounded-lg transition"
                            title="Delete permanently"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </SoftCard>
    </div>
  );
};
