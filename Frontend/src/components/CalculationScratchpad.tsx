import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  IndianRupee, 
  Calculator, 
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Save,
  FolderOpen
} from 'lucide-react';
import { SoftCard } from './SoftCard';

interface ScratchpadItem {
  id: string;
  label: string;
  amount: number;
  isSubtraction: boolean;
}

interface SavedCalculation {
  id: string;
  title: string;
  items: ScratchpadItem[];
  totalAddition: number;
  totalSubtraction: number;
  balance: number;
  date: string;
}

export const CalculationScratchpad: React.FC = () => {
  // Current active working workspace list
  const [items, setItems] = useState<ScratchpadItem[]>(() => {
    const saved = localStorage.getItem('finaura_scratchpad');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      { id: '1', label: 'Projected Rent Estimate', amount: 12000, isSubtraction: true },
      { id: '2', label: 'Expected Overtime Bonus', amount: 5000, isSubtraction: false }
    ];
  });

  // Database of saved calculations
  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>(() => {
    const saved = localStorage.getItem('finaura_saved_calcs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [isSubtraction, setIsSubtraction] = useState(true);
  
  // Title field for saving
  const [calcTitle, setCalcTitle] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    localStorage.setItem('finaura_scratchpad', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('finaura_saved_calcs', JSON.stringify(savedCalculations));
  }, [savedCalculations]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!label.trim() || isNaN(val) || val <= 0) {
      return;
    }

    const newItem: ScratchpadItem = {
      id: Date.now().toString(),
      label: label.trim(),
      amount: val,
      isSubtraction
    };

    setItems(prev => [...prev, newItem]);
    setLabel('');
    setAmount('');
  };

  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(x => x.id !== id));
  };

  const handleClear = () => {
    setItems([]);
  };

  const totalAddition = items.filter(x => !x.isSubtraction).reduce((sum, x) => sum + x.amount, 0);
  const totalSubtraction = items.filter(x => x.isSubtraction).reduce((sum, x) => sum + x.amount, 0);
  const balance = totalAddition - totalSubtraction;

  // Save current calculation to database table
  const handleSaveCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calcTitle.trim() || items.length === 0) return;

    const newSavedCalc: SavedCalculation = {
      id: Date.now().toString(),
      title: calcTitle.trim(),
      items: [...items],
      totalAddition,
      totalSubtraction,
      balance,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    };

    setSavedCalculations(prev => [newSavedCalc, ...prev]);
    setCalcTitle('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Load calculation from table back into draft space
  const handleLoadCalculation = (calc: SavedCalculation) => {
    setItems(calc.items);
  };

  // Delete calculation from database table
  const handleDeleteSavedCalculation = (id: string) => {
    setSavedCalculations(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Draft Workspace */}
      <SoftCard id="calculation-scratchpad-card" variant="elevated" className="space-y-4 border-brand-border/80">
        <div className="flex items-center justify-between border-b border-brand-border pb-2.5">
          <div className="flex items-center gap-2">
            <Calculator className="h-4.5 w-4.5 text-[#8fa892] animate-pulse" />
            <div>
              <h4 className="text-sm font-sans font-bold text-brand-heading">
                Rough Calculator
              </h4>
              <span className="text-[10px] text-brand-subtext font-sans block leading-none mt-0.5">
                Practice budget draft space — does not affect actual accounts or balances.
              </span>
            </div>
          </div>
          {items.length > 0 && (
            <button
              onClick={handleClear}
              className="p-1 hover:bg-rose-50 text-brand-subtext hover:text-brand-clay rounded-lg transition"
              title="Clear active items"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <form onSubmit={handleAddItem} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Item Label (e.g. Car Rent)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 bg-brand-sage-light/10 border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary"
            />
            <div className="relative">
              <span className="absolute left-2.5 top-2.5 text-[11px] text-brand-subtext">
                <IndianRupee className="h-3 w-3" />
              </span>
              <input
                type="number"
                required
                placeholder="Value"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-6 pr-2 py-2 bg-brand-sage-light/10 border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary font-mono"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-brand-sage-light/15 border border-brand-border p-1 rounded-xl flex-1">
              <button
                type="button"
                onClick={() => setIsSubtraction(true)}
                className={`flex-1 py-1 text-[10px] font-sans font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-1 ${
                  isSubtraction 
                    ? 'bg-white text-brand-clay shadow-xs' 
                    : 'text-brand-subtext hover:text-brand-text'
                }`}
              >
                <ArrowDown className="h-3 w-3 text-brand-clay" />
                <span>Deduct Value</span>
              </button>
              <button
                type="button"
                onClick={() => setIsSubtraction(false)}
                className={`flex-1 py-1 text-[10px] font-sans font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-1 ${
                  !isSubtraction 
                    ? 'bg-white text-brand-primary shadow-xs' 
                    : 'text-brand-subtext hover:text-brand-text'
                }`}
              >
                <ArrowUp className="h-3 w-3 text-brand-primary" />
                <span>Add Value</span>
              </button>
            </div>

            <button
              type="submit"
              className="bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold py-2 px-3.5 rounded-xl transition flex items-center justify-center gap-1 shrink-0 h-[34px]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Row</span>
            </button>
          </div>
        </form>

        {/* Sandbox list workspace */}
        {items.length === 0 ? (
          <p className="text-[11px] text-brand-subtext text-center font-sans py-4">
            Add calculation draft items above to see your totals.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
            {items.map(x => (
              <div key={x.id} className="flex items-center justify-between p-2 pl-2.5 rounded-xl bg-brand-sage-light/10 border border-brand-border/40 text-xs font-sans">
                <div className="flex items-center gap-2">
                  <span className={`p-1 rounded-md shrink-0 ${x.isSubtraction ? 'bg-brand-rose-light text-brand-clay' : 'bg-brand-sage-light text-brand-primary'}`}>
                    {x.isSubtraction ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
                  </span>
                  <span className="font-semibold text-brand-text truncate max-w-[130px]" title={x.label}>
                    {x.label}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`font-mono font-bold ${x.isSubtraction ? 'text-brand-clay' : 'text-brand-primary'}`}>
                    {x.isSubtraction ? '-' : '+'} ₹{x.amount.toFixed(0)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(x.id)}
                    className="p-1 text-brand-subtext hover:text-brand-clay hover:bg-brand-rose-light/40 rounded-lg transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sandbox Subtotal balance statement card */}
        <div className="bg-slate-50 border border-brand-border/55 p-3 rounded-2xl flex items-center justify-between text-xs font-sans">
          <div>
            <span className="text-[10px] text-brand-subtext font-bold uppercase tracking-wider block">
              Result Total
            </span>
            <span className={`text-sm font-sans font-black mt-0.5 inline-block ${balance >= 0 ? 'text-brand-primary' : 'text-brand-clay'}`}>
              {balance >= 0 ? '+' : '-'} ₹{Math.abs(balance).toFixed(0)}
            </span>
          </div>
          <div className="text-right text-[10px] text-brand-subtext leading-none pr-1.5">
            <div>Inflow: ₹{totalAddition.toFixed(0)}</div>
            <div className="mt-1">Outflow: ₹{totalSubtraction.toFixed(0)}</div>
          </div>
        </div>

        {/* Save to database table */}
        {items.length > 0 && (
          <form onSubmit={handleSaveCalculation} className="border-t border-brand-border pt-3 flex gap-2">
            <input
              type="text"
              required
              placeholder="Calculation/Plan Title"
              value={calcTitle}
              onChange={(e) => setCalcTitle(e.target.value)}
              className="flex-1 px-3 py-2 bg-white border border-[#cfcabe]/40 rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary"
            />
            <button
              type="submit"
              className="px-3 bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1 h-[32px] shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saveSuccess ? 'Saved!' : 'Save'}</span>
            </button>
          </form>
        )}
      </SoftCard>

      {/* Database table of saved calculations */}
      {savedCalculations.length > 0 && (
        <SoftCard id="saved-calculations-table-card" variant="flat" className="space-y-3 border-brand-border">
          <div className="flex items-center gap-1.5 border-b border-brand-border pb-2.5">
            <FolderOpen className="h-4.5 w-4.5 text-[#8fa892]" />
            <h4 className="text-xs font-sans font-bold text-brand-heading">
              Stored Calculations List
            </h4>
          </div>

          <div className="overflow-x-auto max-h-[220px] overflow-y-auto">
            <table className="w-full text-left text-[11px] font-sans border-collapse">
              <thead>
                <tr className="border-b border-brand-border text-brand-subtext font-bold uppercase tracking-wider bg-brand-sage-light/5 text-[9px]">
                  <th className="py-2 px-2.5">Title</th>
                  <th className="py-2 px-1 text-right">Result</th>
                  <th className="py-2 px-2.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {savedCalculations.map((calc) => (
                  <tr key={calc.id} className="hover:bg-brand-sage-light/5 transition">
                    <td className="py-2.5 px-2.5 font-semibold text-brand-text truncate max-w-[120px]" title={calc.title}>
                      <div>{calc.title}</div>
                      <div className="text-[9px] text-brand-subtext mt-0.5">{calc.date} • {calc.items.length} items</div>
                    </td>
                    <td className="py-2.5 px-1 text-right font-mono font-bold">
                      <span className={calc.balance >= 0 ? 'text-brand-primary' : 'text-brand-clay'}>
                        ₹{calc.balance.toFixed(0)}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleLoadCalculation(calc)}
                          className="px-1.5 py-0.5 bg-brand-sage-light text-brand-primary hover:bg-brand-primary hover:text-white rounded text-[10px] font-bold transition"
                          title="Load calculation back to workspace"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => handleDeleteSavedCalculation(calc.id)}
                          className="p-1 hover:text-brand-clay hover:bg-brand-rose-light/50 rounded transition"
                          title="Delete Calculation"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SoftCard>
      )}
    </div>
  );
};
