'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';
import { ArrowLeft, Sparkles, Send } from 'lucide-react';

export default function CreateExpense() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [userNote, setUserNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !date) {
      setError('Please fill required fields');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await api.post('/expenses', {
        title,
        amount: parseFloat(amount),
        date,
        userNote
      });
      router.push('/expenses');
      router.refresh();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-6 animate-fade-in relative pb-20">
      
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-semibold mb-6 transition-colors shadow-sm bg-white px-4 py-2 rounded-xl group w-fit cursor-pointer"
      >
        <ArrowLeft size={18} className="transform group-hover:-translate-x-1 transition-transform" />
        Back to Expenses
      </button>

      <div className="bg-white/70 backdrop-blur-2xl shadow-2xl overflow-hidden shadow-slate-200/50 border border-white rounded-[2rem] p-8 sm:p-12 relative z-10">
        
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        
        <div className="flex items-center gap-4 mb-2">
           <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-500">
             <Sparkles size={28} />
           </div>
           <h2 className="text-3xl font-extrabold tracking-tight text-slate-800">Add AI Expense</h2>
        </div>
        <p className="text-slate-500 mb-8 font-medium ml-[64px]">Let AI automatically tag and categorize this transaction.</p>

        {error && (
          <div className="bg-rose-50 text-rose-600 p-4 rounded-xl border border-rose-100 font-semibold mb-6 shadow-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold text-sm tracking-wide uppercase">Title *</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required
                placeholder="e.g. Uber ride"
                className="w-full bg-slate-50 border-2 border-slate-100 text-slate-800 font-medium px-4 py-3.5 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold text-sm tracking-wide uppercase">Amount ($) *</label>
              <input 
                type="number" 
                step="0.01" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                required
                placeholder="e.g. 15.50"
                className="w-full bg-slate-50 border-2 border-slate-100 text-slate-800 font-medium px-4 py-3.5 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-slate-700 font-bold text-sm tracking-wide uppercase">Date *</label>
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              required
              className="w-full bg-slate-50 border-2 border-slate-100 text-slate-800 font-medium px-4 py-3.5 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" 
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-slate-700 font-bold text-sm tracking-wide uppercase">Extra Details for AI (Optional)</label>
            <textarea 
              value={userNote} 
              onChange={(e) => setUserNote(e.target.value)} 
              placeholder="Add context to help AI classify better..."
              className="w-full bg-slate-50 border-2 border-slate-100 text-slate-800 font-medium px-4 py-3.5 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none h-32 resize-none" 
            />
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className={`flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-xl shadow-indigo-500/25 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/40 transition-all font-bold tracking-wide outline-none focus:ring-4 focus:ring-indigo-500/30 ${loading ? 'opacity-70 scale-95 pointer-events-none' : ''}`}
            >
              {loading ? (
                 <>
                   <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   Processing AI...
                 </>
              ) : (
                <>
                  <Send size={18} />
                  Analyze & Save
                </>
              )}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
