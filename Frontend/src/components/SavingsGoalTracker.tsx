import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  IndianRupee, 
  Target, 
  TrendingUp, 
  Sparkles, 
  PiggyBank, 
  ArrowRight,
  BookmarkCheck,
  Edit2,
  X
} from 'lucide-react';
import { SavingsGoal } from '../types';
import { SoftCard } from './SoftCard';
import { dataEngine } from '../firebase';

interface SavingsGoalTrackerProps {
  goals: SavingsGoal[];
  onRefresh: () => void;
}

export const SavingsGoalTracker: React.FC<SavingsGoalTrackerProps> = ({
  goals,
  onRefresh
}) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentSaved, setCurrentSaved] = useState('');
  const [targetDate, setTargetDate] = useState(() => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // 90 days out
  const [incrementAmount, setIncrementAmount] = useState<Record<string, string>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom states for editing & safe deletion
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedTarget = parseFloat(targetAmount);
    const parsedSaved = parseFloat(currentSaved) || 0;

    if (!name.trim()) {
      setError('Please provide a milestone description name.');
      return;
    }
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      setError('Please provide a target amount greater than zero.');
      return;
    }
    if (parsedSaved < 0 || parsedSaved > parsedTarget) {
      setError('Current contributions must be non-negative and less than or equal to the target threshold.');
      return;
    }

    setLoading(true);
    try {
      if (editingGoal) {
        await dataEngine.updateGoal(editingGoal.id, {
          name: name.trim(),
          targetAmount: parsedTarget,
          currentSaved: parsedSaved,
          targetDate
        });
        setEditingGoal(null);
      } else {
        await dataEngine.addGoal({
          name: name.trim(),
          targetAmount: parsedTarget,
          currentSaved: parsedSaved,
          targetDate
        });
      }
      setName('');
      setTargetAmount('');
      setCurrentSaved('');
      setShowAddForm(false);
      onRefresh();
    } catch (err: any) {
      setError(err.message || 'Failed to establish savings goal.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setName(goal.name);
    setTargetAmount(goal.targetAmount.toString());
    setCurrentSaved(goal.currentSaved.toString());
    setTargetDate(goal.targetDate);
    setShowAddForm(true);
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingGoal(null);
    setName('');
    setTargetAmount('');
    setCurrentSaved('');
    setError(null);
    setShowAddForm(false);
  };

  const handleContribution = async (goalId: string, current: number, target: number) => {
    const incVal = parseFloat(incrementAmount[goalId]);
    if (isNaN(incVal) || incVal <= 0) {
      setError('Please specify a positive value to contribute.');
      return;
    }

    const newSaved = Math.min(current + incVal, target);
    try {
      await dataEngine.updateGoal(goalId, { currentSaved: newSaved });
      // Reset input
      setIncrementAmount(prev => ({ ...prev, [goalId]: '' }));
      setError(null);
      onRefresh();
    } catch (err) {
      console.error('Failed to contribute money', err);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      await dataEngine.deleteGoal(id);
      setConfirmDeleteId(null);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete goal', err);
    }
  };

  return (
    <div id="goals-panel" className="space-y-6">
      <div className="flex items-center justify-between border-b border-brand-border pb-4">
        <div>
          <h2 className="text-2xl font-sans font-bold text-brand-heading flex items-center gap-2">
            <PiggyBank className="h-5.5 w-5.5 text-brand-primary animate-pulse" />
            <span>Savings Goals Room</span>
          </h2>
          <p className="text-brand-subtext text-xs font-sans">
            Set and fund desired milestones like a laptop, vacation getaway, or an emergency deposit.
          </p>
        </div>

        <button
          onClick={() => {
            if (showAddForm) {
              handleCancelEdit();
            } else {
              setShowAddForm(true);
            }
          }}
          className="px-4 py-2 bg-brand-sage-light text-brand-primary border border-brand-sage-border/50 hover:bg-brand-sage-light/85 rounded-2xl text-xs font-sans font-semibold transition flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>{showAddForm ? 'Close Drawer' : 'New Goal'}</span>
        </button>
      </div>

      {showAddForm && (
        <div className="transform transition-all duration-300 animate-in slide-in-from-top-4">
          <SoftCard id="goal-form-card" variant="elevated" className="border-brand-border/60 bg-gradient-to-r from-white to-brand-sage-light/10 shadow-sm">
            <h3 className="text-sm font-sans font-bold text-brand-heading mb-4 flex items-center gap-1.5">
              <BookmarkCheck className="h-4.5 w-4.5 text-brand-primary" />
              <span>{editingGoal ? 'Edit Target Milestone' : 'Configure Target Milestone'}</span>
            </h3>

            <form onSubmit={handleAddGoal} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-1">
                <label className="text-[11px] font-sans font-semibold text-brand-subtext uppercase tracking-wider ml-1">Target Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. High-End Workstation Laptop"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary transition-all shadow-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans font-semibold text-brand-subtext uppercase tracking-wider ml-1">Desired Value</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 px-1 text-slate-400 text-xs font-sans"><IndianRupee className="h-3 w-3 inline" /></span>
                  <input
                    type="number"
                    required
                    placeholder="0.00"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full pl-7 pr-4 py-2 bg-white border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary transition-all shadow-sm font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans font-semibold text-brand-subtext uppercase tracking-wider ml-1">Current Contributed</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 px-1 text-slate-400 text-xs font-sans"><IndianRupee className="h-3 w-3 inline" /></span>
                  <input
                    type="number"
                    placeholder="0"
                    value={currentSaved}
                    onChange={(e) => setCurrentSaved(e.target.value)}
                    className="w-full pl-7 pr-4 py-2 bg-white border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary transition-all shadow-sm font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans font-semibold text-brand-subtext uppercase tracking-wider ml-1">Deadline Goal</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:border-brand-primary transition-all shadow-sm"
                />
              </div>

              {error && (
                <div className="col-span-1 md:col-span-4 p-3 bg-brand-rose-light/50 border border-brand-rose-light text-brand-clay rounded-xl text-xs mt-2">
                  {error}
                </div>
              )}

              <div className="col-span-1 md:col-span-4 flex justify-end gap-2 mt-2 pt-2 border-t border-brand-border">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 bg-brand-sage-light/20 hover:bg-brand-sage-light/40 text-brand-subtext rounded-xl text-xs font-sans font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  id="submit-goal-btn"
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-brand-primary hover:bg-brand-primary-hover text-white rounded-xl text-xs font-sans font-semibold transition shadow-sm hover:shadow flex items-center justify-center gap-1.5 disabled:opacity-50 h-9"
                >
                  {loading ? (
                    <span className="inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : editingGoal ? (
                    <>
                      <Edit2 className="h-4 w-4" />
                      <span>Update Saving Target</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Create Saving Target</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </SoftCard>
        </div>
      )}

      {goals.length === 0 ? (
        <SoftCard variant="flat" className="flex flex-col items-center justify-center py-16 text-center border-brand-border/40">
          <div className="p-4 bg-brand-sage-light text-brand-primary rounded-3xl mb-4">
            <Target className="h-8 w-8" />
          </div>
          <p className="text-brand-text font-sans font-semibold text-sm">
            Ready to track beautiful milestones?
          </p>
          <p className="text-brand-subtext text-xs max-w-sm mt-1">
            Build your first savings plan by declaring what you wish to unlock. Contribute micro-payments online anytime to trace progressive trackers!
          </p>
        </SoftCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const percentage = Math.min((goal.currentSaved / goal.targetAmount) * 100, 100);
            const isFinished = goal.currentSaved >= goal.targetAmount;
            const isConfirmingDelete = confirmDeleteId === goal.id;
            
            return (
              <SoftCard 
                id={`goal-item-${goal.id}`}
                key={goal.id} 
                variant={isFinished ? 'success' : 'elevated'}
                className="relative flex flex-col justify-between py-6 px-6 border-brand-border/80 min-h-[220px]"
              >
                {isConfirmingDelete ? (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 p-4 flex flex-col items-center justify-center text-center animate-in fade-in duration-200 rounded-3xl">
                    <p className="text-xs font-sans font-bold text-slate-700 mb-3">Remove this saving milestone permanently?</p>
                    <div className="flex gap-2 w-full max-w-[180px]">
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex-1 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="flex-1 py-1.5 px-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-[10px] font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : null}

                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-base font-sans font-bold text-brand-heading leading-snug">
                      {goal.name}
                    </h4>

                    <div className="flex items-center gap-1 group-hover:opacity-100 opacity-100 sm:opacity-70 pr-4">
                      <button
                        onClick={() => handleStartEdit(goal)}
                        className="p-1 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-primary rounded-lg transition"
                        title="Edit Saving Target"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(goal.id)}
                        className="p-1 hover:bg-brand-sage-light/50 text-brand-subtext hover:text-brand-clay rounded-lg transition"
                        title="Remove objective"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-brand-subtext text-[10px] uppercase tracking-wider font-semibold mb-4">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>Target Date: {goal.targetDate}</span>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div>
                  <div className="flex justify-between items-baseline mb-2 font-mono">
                    <div className="text-xs">
                      <span className="font-bold text-brand-text">₹{goal.currentSaved.toFixed(0)}</span>
                      <span className="text-brand-subtext text-[11px]"> saved out of ₹{goal.targetAmount.toFixed(0)}</span>
                    </div>
                    <span className="text-xs font-bold text-brand-primary">
                      {percentage.toFixed(0)}%
                    </span>
                  </div>

                  {/* Progressive Gauge */}
                  <div className="h-2.5 w-full bg-brand-sage-light/30 rounded-full overflow-hidden mb-5 border border-brand-border/30">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFinished ? 'bg-brand-primary' : 'bg-gradient-to-r from-brand-primary via-brand-primary-hover to-brand-ocher'
                      }`} 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  {/* Micro Contribution inline panel */}
                  {!isFinished ? (
                    <div className="flex items-center gap-2 mt-2 pt-3 border-t border-brand-border">
                      <div className="relative flex-1">
                        <div className="absolute left-3 top-2 px-1 text-slate-400 text-xs font-sans">
                          <IndianRupee className="h-3 w-3 inline" />
                        </div>
                        <input
                          id={`contribute-input-${goal.id}`}
                          type="number"
                          placeholder="Amount"
                          value={incrementAmount[goal.id] || ''}
                          onChange={(e) => setIncrementAmount(prev => ({ ...prev, [goal.id]: e.target.value }))}
                          className="w-full pl-6 pr-2 py-1.5 bg-brand-sage-light/10 border border-brand-border rounded-xl text-xs font-sans text-brand-text focus:outline-none focus:bg-white"
                        />
                      </div>
                      <button
                        onClick={() => handleContribution(goal.id, goal.currentSaved, goal.targetAmount)}
                        className="py-1.5 px-3 bg-brand-sage-light text-brand-primary hover:bg-[#7a967e]/20 text-[11px] font-sans font-semibold rounded-xl transition flex items-center gap-1 border border-brand-sage-border/50"
                      >
                        <span>Contribute</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 text-center text-xs font-sans font-bold text-brand-primary/95 flex items-center justify-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 animate-bounce" />
                      <span>Milestone Achieved! Great job!</span>
                    </div>
                  )}
                </div>
              </SoftCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
