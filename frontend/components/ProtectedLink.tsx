'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { Lock, X, LogIn } from 'lucide-react';

interface ProtectedLinkProps {
  href: string;
  isLoggedIn: boolean;
  className?: string;
  children: React.ReactNode;
}

export default function ProtectedLink({ href, isLoggedIn, className, children }: ProtectedLinkProps) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    if (!isLoggedIn) {
      e.preventDefault();
      setShowModal(true);
    }
  };

  return (
    <>
      <Link href={href} onClick={handleClick} className={className}>
        {children}
      </Link>

      {showModal && !isLoggedIn && mounted && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 animate-fade-in">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowModal(false)}
          />
          
          {/* Modal */}
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-fade-in origin-bottom">
            <div className="p-8 pb-10">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 mb-6 mx-auto">
                <Lock size={32} strokeWidth={2.5} />
              </div>
              
              <h3 className="text-2xl font-extrabold tracking-tight text-center text-slate-800 mb-3">
                Authentication Required
              </h3>
              
              <p className="text-slate-500 text-center font-medium max-w-[16rem] mx-auto mb-8 leading-relaxed">
                Please securely login to access this premium AI feature and add a new expense.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3.5 px-4 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    router.push('/login');
                  }}
                  className="flex-1 flex justify-center items-center gap-2 py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all font-medium"
                >
                  <LogIn size={18} />
                  Login Now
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
