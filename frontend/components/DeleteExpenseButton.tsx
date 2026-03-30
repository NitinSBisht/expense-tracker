'use client';

import { useRouter } from 'next/navigation';
import { api } from '../services/api';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function DeleteExpenseButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await api.delete(`/expenses/${id}`);
      setShowModal(false);
      router.refresh();
    } catch (err) {
      alert('Failed to delete expense');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setShowModal(true)} 
        disabled={loading}
        className={`p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm group ${loading ? 'opacity-50' : ''}`}
        aria-label="Delete Expense"
      >
        <Trash2 size={18} className="transform group-hover:scale-110 transition-transform" />
      </button>

      {showModal && mounted && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 animate-fade-in">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => !loading && setShowModal(false)}
          />
          
          {/* Modal */}
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-fade-in origin-bottom">
            <div className="p-8">
              <div className="w-16 h-16 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-500 mb-6 mx-auto">
                <AlertTriangle size={32} strokeWidth={2.5} />
              </div>
              
              <h3 className="text-2xl font-extrabold tracking-tight text-center text-slate-800 mb-2">
                Delete transaction?
              </h3>
              
              <p className="text-slate-500 text-center font-medium max-w-[16rem] mx-auto mb-8">
                This action cannot be undone. All AI generated tags and data will be permanently removed.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  className="flex-1 py-3.5 px-4 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className={`flex-1 flex justify-center items-center gap-2 py-3.5 px-4 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-500/30 transition-all ${loading ? 'opacity-70 pointer-events-none' : ''}`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Yes, delete it'}
                </button>
              </div>
            </div>
            
            {/* Close Cross */}
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
