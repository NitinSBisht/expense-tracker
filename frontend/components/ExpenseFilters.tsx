'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import Link from 'next/link';

export default function ExpenseFilters({ 
  defaultCategory, 
  defaultTag 
}: { 
  defaultCategory: string;
  defaultTag: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [category, setCategory] = useState(defaultCategory);
  const [tag, setTag] = useState(defaultTag);
  const [isPending, setIsPending] = useState(false);

  // Debounce API calls locally while typing
  useEffect(() => {
    setIsPending(true);
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      
      let changed = false;
      
      if (category) {
        if (params.get('category') !== category) {
          params.set('category', category);
          changed = true;
        }
      } else if (params.has('category')) {
        params.delete('category');
        changed = true;
      }

      if (tag) {
        if (params.get('tag') !== tag) {
          params.set('tag', tag);
          changed = true;
        }
      } else if (params.has('tag')) {
        params.delete('tag');
        changed = true;
      }
      
      if (changed) {
        params.delete('page'); // Reset to page 1 when filters change
        const newQueryString = params.toString();
        router.push(pathname + (newQueryString ? '?' + newQueryString : ''));
      }
      setIsPending(false);

    }, 600); // 600ms debounce delay

    return () => clearTimeout(timer);
  }, [category, tag, pathname, router, searchParams]);

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-end relative overflow-hidden">
      {/* Tiny subtle loading bar when debouncing */}
      <div className={`absolute top-0 left-0 h-0.5 bg-indigo-500 transition-all duration-300 ${isPending ? 'w-full opacity-100' : 'w-0 opacity-0'}`} />
      
      <div className="flex-1 w-full space-y-1.5 relative">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Search Category</label>
        <div className="relative">
          <input 
            type="text" 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Food" 
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-medium px-4 py-2.5 pl-10 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" 
          />
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
        </div>
      </div>

      <div className="flex-1 w-full space-y-1.5 relative">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Search Tag</label>
        <div className="relative">
          <input 
            type="text" 
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="e.g. coffee" 
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-medium px-4 py-2.5 pl-10 rounded-xl focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none" 
          />
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
        </div>
      </div>

      <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
        {(category || tag) && (
          <button 
            onClick={() => { setCategory(''); setTag(''); }}
            className="flex-1 md:flex-none flex items-center gap-2 justify-center bg-slate-100 text-slate-600 hover:bg-slate-200 px-6 py-2.5 rounded-xl font-bold transition-colors"
          >
            <X size={18} />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
