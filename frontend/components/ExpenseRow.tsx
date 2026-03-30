'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import DeleteExpenseButton from '@/components/DeleteExpenseButton';
import Cookies from 'js-cookie';
import { X, Calendar, DollarSign, AlignLeft, Tag as TagIcon, Fingerprint } from 'lucide-react';
import { createPortal } from 'react-dom';

export default function ExpenseRow({ expense }: { expense: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<any>(null);

  const handleRowClick = async (e: React.MouseEvent) => {
    // Do not open if they click the Delete button area
    if ((e.target as HTMLElement).closest('.delete-btn-container')) return;
    
    setIsOpen(true);
    
    if (!details) {
      setLoading(true);
      try {
        const token = Cookies.get('token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/expenses/${expense.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        setDetails(json.data || json); // Support standard JSON wrapper
      } catch (err) {
        console.error('Failed to single fetch expense', err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <tr onClick={handleRowClick} className="hover:bg-indigo-50/30 transition-colors group cursor-pointer">
        <td className="px-8 py-5 text-slate-500 font-medium">
          {format(new Date(expense.date), 'MMM dd, yyyy')}
        </td>
        <td className="px-8 py-5">
          <p className="font-semibold text-slate-800 text-base">{expense.title}</p>
          {expense.tags && expense.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {expense.tags.map((tag: string) => (
                <span key={tag} className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-1 rounded-md border border-slate-200/60">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </td>
        <td className="px-8 py-5">
          <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-indigo-100">
            {expense.category}
          </span>
        </td>
        <td className="px-8 py-5 font-black text-slate-800 text-lg">
          ${expense.amount.toFixed(2)}
        </td>
        <td className="px-8 py-5 text-right w-24 delete-btn-container" onClick={(e) => e.stopPropagation()}>
           <DeleteExpenseButton id={expense.id} />
        </td>
      </tr>

      {/* Natively Portaled Modal overlay to fix table overflow trapping */}
      {isOpen && typeof window !== 'undefined' && createPortal(
        <div className="fixed inset-0 flex items-center justify-center p-4" style={{ zIndex: 99999 }}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setIsOpen(false)} />
          <div className="bg-white rounded-[2rem] shadow-2xl shadow-indigo-500/10 w-full max-w-xl max-h-[90vh] overflow-y-auto relative animate-fade-in z-10 p-1">
            <div className="p-8 pb-10 space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-4 border border-indigo-100">
                    <Fingerprint size={14} />
                    Verified Transaction
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                    {expense.title}
                  </h2>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-500 hover:text-slate-700 transition-colors">
                  <X size={20} />
                </button>
              </div>

              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4">
                  <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                  <p className="text-sm font-bold text-slate-400 animate-pulse">Fetching Secure Record...</p>
                </div>
              ) : details ? (
                <div className="space-y-6">
                  {/* Glass cards */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                      <div className="text-slate-400 font-bold text-[10px] uppercase tracking-wider mb-2 flex items-center gap-1.5"><DollarSign size={14}/> Amount</div>
                      <div className="text-3xl font-black text-slate-800">${Number(details.amount).toFixed(2)}</div>
                    </div>
                    <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-50">
                      <div className="text-indigo-400 font-bold text-[10px] uppercase tracking-wider mb-2 flex items-center gap-1.5"><Calendar size={14}/> Date</div>
                      <div className="text-lg font-bold text-slate-700">{format(new Date(details.date), 'MMMM dd, yyyy')}</div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                    <div className="text-slate-400 font-bold text-[10px] uppercase tracking-wider mb-3 flex items-center gap-1.5"><TagIcon size={14}/> AI Classification</div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="bg-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-xl text-sm border border-indigo-200">
                        {details.category}
                      </span>
                      {details.tags && typeof details.tags === 'string' 
                        ? JSON.parse(details.tags || '[]').map((tag: string) => (
                            <span key={tag} className="text-xs font-bold uppercase tracking-wider bg-white text-slate-600 px-3 py-2 rounded-xl border border-slate-200">
                              {tag}
                            </span>
                          ))
                        : details.tags?.map((tag: string) => (
                            <span key={tag} className="text-xs font-bold uppercase tracking-wider bg-white text-slate-600 px-3 py-2 rounded-xl border border-slate-200">
                              {tag}
                            </span>
                          ))}
                    </div>
                  </div>

                  {details.note && (
                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                      <div className="text-slate-400 font-bold text-[10px] uppercase tracking-wider mb-3 flex items-center gap-1.5"><AlignLeft size={14}/> AI Generated Note</div>
                      <p className="text-slate-600 font-medium leading-relaxed">
                        {details.note}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 font-medium">Failed to load detailed record.</div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
