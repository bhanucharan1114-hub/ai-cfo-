import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Lightbulb, Loader2 } from 'lucide-react';
import { getAllTransactions } from '../lib/supabase.ts';
import { generateStrategicAdvice } from '../lib/groq.ts';

export function DashboardView() {
  const [data, setData] = useState({ income: 0, expense: 0, profit: 0 });
  const [advice, setAdvice] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        // Fetch strictly from Database logic
        const txs = await getAllTransactions();
        
        let income = 0;
        let expense = 0;
        
        txs?.forEach(tx => {
          if (tx.type === 'income') {
            income += Number(tx.amount);
          } else {
            expense += Number(tx.amount);
          }
        });

        const profit = income - expense;
        const dashboardData = { income, expense, profit };
        
        setData(dashboardData);

        if (txs && txs.length > 0) {
          // Send formatted string envelope to Strategy Engine
          const envelopeString = `Gross Income: $${income}, Gross Expense: $${expense}, Net Profit: $${profit}. Please provide 3 actionable insights.`;
          const aiAdvice = await generateStrategicAdvice(envelopeString);
          
          if (aiAdvice && aiAdvice.insights) {
              setAdvice(aiAdvice.insights);
          } else if (Array.isArray(aiAdvice)) {
              setAdvice(aiAdvice);
          } else if (aiAdvice.advice) {
              setAdvice(aiAdvice.advice);
          } else {
            setAdvice(["Maintain a healthy cash reserve.", "Review operational expenses."]);
          }
        } else {
          setAdvice(["No transaction data available in the database."]);
        }
      } catch (err: any) {
        console.error("DASHBOARD_ENGINE_ERROR:", err);
        setAdvice(["Unable to load insights. Database connection failed."]);
      } finally {
        setLoading(false);
      }
    }
    
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in duration-500">
      <header className="mb-4">
        <h2 className="text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-gray-400">Financial overview</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Gross Income</p>
              <h3 className="text-3xl font-bold text-white mt-2">
                ${data.income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 bg-accent/10 rounded-xl">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Gross Expenses</p>
              <h3 className="text-3xl font-bold text-white mt-2">
                ${data.expense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 bg-red-500/10 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-gray-300 text-sm font-medium">Net Profit</p>
              <h3 className="text-3xl font-bold text-white mt-2">
                ${data.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 bg-primary/20 rounded-xl border border-primary/30">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
          </div>
          <p className="text-primary text-sm mt-4 relative z-10 font-medium">
            Margin: {data.income > 0 ? ((data.profit / data.income) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      <div className="glass-panel p-6 flex-1 bg-gradient-to-br from-surface/40 to-primary/5 border-primary/20 overflow-y-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Lightbulb className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-lg font-bold text-white">Insights</h3>
        </div>
        
        <div className="space-y-4">
          {advice.map((item, index) => (
            <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors flex gap-3 items-start">
              <span className={`font-bold mt-0.5 ${index === 0 ? 'text-primary' : index === 1 ? 'text-accent' : 'text-secondary'}`}>
                {index + 1}.
              </span>
              <p className="text-gray-200 leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
