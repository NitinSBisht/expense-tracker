import Link from 'next/link';
import { Suspense } from 'react';
import ExpenseSummary from '@/components/ExpenseSummary';
import { Sparkles, ArrowRight } from 'lucide-react';

import { cookies } from 'next/headers';
import ProtectedLink from '@/components/ProtectedLink';
import TimeFilterChart from '@/components/TimeFilterChart';

async function DashboardTimeChartWrapper({ token }: { token: string }) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/expenses`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const data = await res.json();
    return <TimeFilterChart expenses={data?.data?.expenses || []} />;
  } catch (e) {
    return null;
  }
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const isLoggedIn = !!token;

  return (
    <div className="space-y-10 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-gradient-to-r from-indigo-900 to-slate-900 p-8 sm:p-12 shadow-2xl rounded-3xl text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full blur-[100px] opacity-20 pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500 rounded-full blur-[100px] opacity-20 pointer-events-none" />
        
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3">
            Dashboard
          </h1>
          <p className="text-indigo-200 text-lg font-medium opacity-90 max-w-lg">
            Welcome to your AI-powered financial command center. 
          </p>
        </div>
        
        <ProtectedLink 
              href="/expenses/create" 
              isLoggedIn={isLoggedIn}
              className="relative z-10 flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition-all outline-none focus:ring-4 focus:ring-indigo-500/30 transform hover:-translate-y-0.5">
          <Sparkles size={18} />
          New AI Expense
        </ProtectedLink>
      </div>

      <div className="flex flex-col xl:flex-row gap-8">
        <div className="bg-white/60 backdrop-blur-3xl border border-white p-8 shadow-xl shadow-slate-200/40 rounded-[2rem] flex-1">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-800">Financial Overview</h2>
          </div>
          <Suspense fallback={<div className="h-64 flex items-center justify-center text-slate-400 animate-pulse">Analyzing Financials...</div>}>
            <ExpenseSummary />
          </Suspense>
        </div>
      </div>
      
      {isLoggedIn && (
        <Suspense fallback={<div className="h-96 bg-white/60 rounded-[2rem] animate-pulse" />}>
          <DashboardTimeChartWrapper token={token} />
        </Suspense>
      )}

      <div className="flex">
        <ProtectedLink href="/expenses" isLoggedIn={isLoggedIn} className="group flex items-center gap-2 text-indigo-600 font-semibold hover:text-indigo-500 transition-colors">
          View Detailed Transactions
          <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
        </ProtectedLink>
      </div>
    </div>
  );
}
