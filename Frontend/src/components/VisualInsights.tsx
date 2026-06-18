import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  IndianRupee, 
  Calendar, 
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  ArrowRight
} from 'lucide-react';
import { Transaction, Budget } from '../types';
import { SoftCard } from './SoftCard';

interface VisualInsightsProps {
  transactions: Transaction[];
  budgets: Budget[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#8fa892',         // Sage green accent
  Housing: '#b58d7c',      // Gentle clay terracotta
  Transport: '#c9a572',    // Sunny warm gold/ocher
  Shopping: '#dbbf91',     // Soft wheat/sand
  Utilities: '#a6bbb0',    // Slate sage tint
  Entertainment: '#cca795',// Warm peach stone
  Health: '#aabea8',       // Willow leaf
  Education: '#e3d2bf',    // Warm linen
  Miscellaneous: '#cfcabe' // Soft river stone
};

const DEFAULT_COLOR = '#cfcabe';

export const VisualInsights: React.FC<VisualInsightsProps> = ({
  transactions,
  budgets
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Focus only on active month expenses
  const activeMonth = new Date().toISOString().substring(0, 7); // "YYYY-MM"
  const currentMonthExpenses = transactions.filter(
    tx => tx.type === 'expense' && tx.date.startsWith(activeMonth)
  );

  const totalExpense = currentMonthExpenses.reduce((sum, tx) => sum + tx.amount, 0);

  // Group expenses by category
  const categoryTotals = currentMonthExpenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryTotals).map(([category, val]) => {
    const amount = Number(val);
    return {
      category,
      amount,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0
    };
  }).sort((a, b) => b.amount - a.amount);

  // Calculations for custom SVG Pie Chart
  let cumulativePercent = 0;
  
  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  // Generate SVG Pie slices
  const slices = chartData.map((slice, index) => {
    const startPercent = cumulativePercent;
    cumulativePercent += slice.percentage / 100;
    const endPercent = cumulativePercent;

    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(endPercent);

    // If slice is 100%, we make it full circle
    const isFullCircle = slice.percentage >= 99.9;
    const largeArcFlag = slice.percentage > 50 ? 1 : 0;

    const radius = 35;
    const x1 = 50 + radius * startX;
    const y1 = 50 + radius * startY;
    const x2 = 50 + radius * endX;
    const y2 = 50 + radius * endY;

    const d = isFullCircle 
      ? `M 50 15 A 35 35 0 1 1 49.9 15 Z`
      : `M 50 50 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

    const color = CATEGORY_COLORS[slice.category] || DEFAULT_COLOR;

    return {
      path: d,
      color,
      category: slice.category,
      amount: slice.amount,
      percentage: slice.percentage,
      index
    };
  });

  // Calculate dynamic advisory insights
  const remainingBudgetAmount = budgets
    .filter(b => b.monthYear === activeMonth)
    .reduce((sum, b) => {
      const spentForCat = categoryTotals[b.category] || 0;
      return sum + Math.max(b.limitAmount - spentForCat, 0);
    }, 0);

  const daysInMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0
  ).getDate();
  const currentDay = new Date().getDate();
  const remainingDays = Math.max(daysInMonth - currentDay + 1, 1);
  const safeDailySpend = remainingBudgetAmount / remainingDays;

  return (
    <div id="insights-panel" className="space-y-6">
      <div>
        <h2 className="text-2xl font-sans font-bold text-brand-heading flex items-center gap-2">
          <PieChart className="h-5.5 w-5.5 text-brand-primary" />
          <span>Spending Analysis</span>
        </h2>
        <p className="text-brand-subtext text-xs font-sans">
          Check where your money goes with simple charts of your monthly expenses.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Card: Beautiful Donut Chart Visual */}
        <div className="lg:col-span-6">
          <SoftCard id="chart-card" variant="elevated" className="flex flex-col items-center justify-between min-h-[420px] border-brand-border/80">
            <h3 className="text-base font-sans font-bold text-brand-heading text-left w-full mb-6 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-brand-primary rounded-full animate-ping" />
              <span>Monthly Expenditures ({activeMonth})</span>
            </h3>

            {slices.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="relative w-40 h-40 rounded-full bg-brand-sage-light/10 border border-brand-border/40 flex items-center justify-center mb-4">
                  <PieChart className="h-10 w-10 text-brand-subtext" />
                </div>
                <p className="text-brand-subtext text-xs max-w-xs leading-relaxed">
                  Add an expense this month to see your category chart here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full flex-1">
                {/* SVG graphic canvas */}
                <div className="relative w-48 h-48 md:w-56 md:h-56">
                  <svg 
                    viewBox="0 0 100 100" 
                    className="w-full h-full rotate-[-90deg] cursor-pointer drop-shadow-sm/60"
                  >
                    {slices.map((slice) => (
                      <path
                        id={`chart-slice-${slice.index}`}
                        key={slice.index}
                        d={slice.path}
                        fill={slice.color}
                        onMouseEnter={() => setHoverIndex(slice.index)}
                        onMouseLeave={() => setHoverIndex(null)}
                        className={`transition-all duration-300 origin-center ${
                          hoverIndex === slice.index ? 'scale-[1.04] filter brightness-95' : 'scale-100'
                        }`}
                      />
                    ))}
                    {/* Donut mask cut-out */}
                    <circle cx="50" cy="50" r="18" fill="white" className="shadow-none" />
                  </svg>

                  {/* Dynamic center indicator code */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                    <span className="text-[10px] uppercase font-bold text-brand-subtext tracking-wider">
                      {hoverIndex !== null ? slices[hoverIndex].category : 'Total'}
                    </span>
                    <span className="text-lg font-sans font-bold text-brand-heading mt-0.5">
                      ₹{hoverIndex !== null ? slices[hoverIndex].amount.toFixed(0) : totalExpense.toFixed(0)}
                    </span>
                    <span className="text-[10px] text-brand-primary font-mono font-bold">
                      {hoverIndex !== null ? `${slices[hoverIndex].percentage.toFixed(0)}%` : '100%'}
                    </span>
                  </div>
                </div>

                {/* Slices legend */}
                <div className="flex-1 space-y-2 max-h-[220px] overflow-y-auto pr-2">
                  {chartData.map((slice, idx) => {
                    const color = CATEGORY_COLORS[slice.category] || DEFAULT_COLOR;
                    return (
                      <div 
                        onMouseEnter={() => setHoverIndex(idx)}
                        onMouseLeave={() => setHoverIndex(null)}
                        key={slice.category}
                        className={`flex items-center justify-between p-2 rounded-xl transition-all border ${
                          hoverIndex === idx 
                            ? 'bg-brand-sage-light/35 border-brand-border/60' 
                            : 'bg-transparent border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/5" 
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-xs font-sans font-bold text-brand-text">
                            {slice.category}
                          </span>
                        </div>
                        <div className="text-right font-mono text-[11px] font-semibold text-brand-text">
                          <span>₹{slice.amount.toFixed(0)}</span>
                          <span className="text-brand-subtext ml-1">({slice.percentage.toFixed(0)}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </SoftCard>
        </div>

        {/* Right Column: Predictive Insights */}
        <div className="lg:col-span-6 space-y-4">
          <SoftCard id="insights-summary-card" variant="gradient-pastel" className="min-h-[200px] flex flex-col justify-between font-medium">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-brand-ocher animate-pulse animate-duration-1000" />
                <h4 className="text-sm font-sans font-bold text-brand-primary uppercase tracking-wide">
                  Smart Budget Guard
                </h4>
              </div>
              <p className="text-brand-primary text-xs font-sans leading-relaxed">
                We looked at your set budgets and your monthly transactions. Here is your spending limit for the rest of the month:
              </p>
            </div>

            {safeDailySpend > 0 ? (
              <div className="bg-white/70 backdrop-blur-sm border border-brand-border/50 p-4 rounded-2xl flex items-center justify-between mt-4">
                <div>
                  <span className="text-[10px] font-sans font-bold text-brand-subtext capitalize">
                    Recommended daily limit
                  </span>
                  <div className="flex items-baseline gap-1 mt-1 text-2xl font-sans font-extrabold text-brand-primary leading-none">
                    <span>₹{safeDailySpend.toFixed(2)}</span>
                    <span className="text-xs text-brand-subtext font-medium"> / day</span>
                  </div>
                </div>

                <div className="p-3 bg-brand-sage-light text-brand-primary border border-brand-sage-border/30 rounded-xl">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            ) : (
              <div className="bg-brand-rose-light/50 border border-brand-rose-light text-brand-clay p-4 rounded-2xl flex items-center justify-between mt-4">
                <div>
                  <span className="text-[10px] font-sans font-bold text-brand-clay uppercase tracking-widest">
                    No Budget Left
                  </span>
                  <p className="text-brand-clay/90 text-[11px] font-sans mt-0.5 max-w-[210px] leading-relaxed">
                    You have reached your budget limit! Try raising your budget details to stay safe.
                  </p>
                </div>

                <div className="p-2 bg-brand-rose-light text-brand-clay rounded-xl border border-brand-rose-light/60">
                  <AlertTriangle className="h-5 w-5 animate-bounce" />
                </div>
              </div>
            )}
          </SoftCard>

          {/* Core Analytics Cards */}
          <div className="grid grid-cols-2 gap-4">
            <SoftCard variant="elevated" className="py-5 px-5 flex flex-col justify-between h-40 border-brand-border/80">
              <span className="text-[10px] font-sans font-bold text-brand-subtext uppercase tracking-widest">
                Highest Category
              </span>
              <div>
                <h5 className="text-lg font-sans font-extrabold text-brand-heading leading-snug mt-2">
                  {chartData.length > 0 ? chartData[0].category : 'N/A'}
                </h5>
                <p className="text-xs font-mono font-bold text-brand-clay mt-0.5">
                  {chartData.length > 0 ? `₹${chartData[0].amount.toFixed(2)}` : '₹0.00'}
                </p>
              </div>
            </SoftCard>

            <SoftCard variant="elevated" className="py-5 px-5 flex flex-col justify-between h-40 border-brand-border/80">
              <span className="text-[10px] font-sans font-bold text-brand-subtext uppercase tracking-widest">
                Remaining Budget
              </span>
              <div>
                <h5 className="text-lg font-sans font-extrabold text-brand-heading leading-snug mt-2">
                  {remainingBudgetAmount > 0 ? `₹${remainingBudgetAmount.toFixed(0)}` : 'Limit Reached'}
                </h5>
                <p className="text-xs font-sans font-bold text-brand-primary mt-0.5">
                  Budget left to spend
                </p>
              </div>
            </SoftCard>
          </div>
        </div>
      </div>
    </div>
  );
};
