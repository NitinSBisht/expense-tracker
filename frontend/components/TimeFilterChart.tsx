'use client';

import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, subDays, subMonths, isSameDay, isSameMonth, parseISO, startOfDay, isWithinInterval, startOfYear } from 'date-fns';

type FilterType = 'day' | 'week' | 'month' | 'year';

export default function TimeFilterChart({ expenses }: { expenses: any[] }) {
  const [filter, setFilter] = useState<FilterType>('month');

  const chartData = useMemo(() => {
    const now = new Date();
    
    if (filter === 'day') {
      // Group by hours of today
      const todayExpenses = expenses.filter(e => isSameDay(parseISO(e.date), now));
      const hourlyData = Array.from({ length: 24 }).map((_, i) => ({
        label: `${i}:00`,
        value: 0
      }));
      todayExpenses.forEach(e => {
        const hour = parseISO(e.date).getHours();
        hourlyData[hour].value += e.amount;
      });
      return hourlyData.filter(h => h.value > 0 || parseInt(h.label) % 4 === 0);
    } 
    
    if (filter === 'week') {
      // Last 7 days
      const days = Array.from({ length: 7 }).map((_, i) => {
        const date = subDays(now, 6 - i);
        return {
          date,
          label: format(date, 'EEE'),
          value: 0
        };
      });
      expenses.forEach(e => {
        const eDate = parseISO(e.date);
        const dayMatch = days.find(d => isSameDay(d.date, eDate));
        if (dayMatch) dayMatch.value += e.amount;
      });
      return days.map(d => ({ label: d.label, value: d.value }));
    }
    
    if (filter === 'month') {
      // Last 4 weeks / approximately 30 days chunked or simply last 30 days
      const days = Array.from({ length: 15 }).map((_, i) => {
        const date = subDays(now, 14 - i);
        return {
          date,
          label: format(date, 'd MMM'),
          value: 0
        };
      });
      expenses.forEach(e => {
         const eDate = parseISO(e.date);
         const dayMatch = days.find(d => isSameDay(d.date, eDate));
         if (dayMatch) dayMatch.value += e.amount;
      });
      return days.map(d => ({ label: d.label, value: d.value }));
    }
    
    // Year filter
    const months = Array.from({ length: 12 }).map((_, i) => {
      const date = subMonths(now, 11 - i);
      return {
        date,
        label: format(date, 'MMM'),
        value: 0
      };
    });
    expenses.forEach(e => {
      const eDate = parseISO(e.date);
      const match = months.find(m => isSameMonth(m.date, eDate));
      if (match) match.value += e.amount;
    });
    return months.map(m => ({ label: m.label, value: m.value }));

  }, [expenses, filter]);

  const totalForFilter = chartData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 flex flex-col w-full">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8">
        <div className="shrink-0">
          <h3 className="text-xl font-bold tracking-tight text-slate-800">Expense Trends</h3>
          <p className="text-slate-500 font-medium mt-1">
            Total {filter}: <span className="font-extrabold text-indigo-600">${totalForFilter.toFixed(2)}</span>
          </p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-xl overflow-x-auto w-full xl:w-auto overflow-hidden">
          {['day', 'week', 'month', 'year'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as FilterType)}
              className={`flex-1 min-w-[70px] px-3 lg:px-5 py-2.5 rounded-lg text-sm font-bold tracking-wide capitalize transition-all ${
                filter === f 
                  ? 'bg-white shadow-sm text-indigo-600' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis 
              dataKey="label" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
              tickFormatter={(val) => `$${val}`}
            />
            <Tooltip 
              cursor={{ fill: '#F1F5F9' }}
              contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', padding: '12px 16px', fontWeight: 'bold', color: '#1E293B' }}
              formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Spent']}
              labelStyle={{ color: '#64748B', marginBottom: '4px' }}
            />
            <Bar 
              dataKey="value" 
              radius={[6, 6, 6, 6]}
              maxBarSize={40}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.value > 0 ? '#6366F1' : '#CBD5E1'} 
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
