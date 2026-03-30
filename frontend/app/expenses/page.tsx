import { cookies } from 'next/headers';
import Link from 'next/link';
import { format } from 'date-fns';
import DeleteExpenseButton from '@/components/DeleteExpenseButton';
import { Sparkles, History, Search, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import ExpenseFilters from '@/components/ExpenseFilters';
import DownloadCsvButton from '@/components/DownloadCsvButton';
import ExpenseRow from '@/components/ExpenseRow';

async function getExpenses(token: string, category?: string, tag?: string, page?: string, sort?: string) {
  try {
    let url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/expenses`;
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (tag) params.append('tag', tag);
    if (page) params.append('page', page);
    if (sort) params.append('sort', sort);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    return res.json();
  } catch (e) {
    return null;
  }
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> // In Nextjs 15 this is a promise
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  const resolvedParams = await searchParams;
  const categoryFilter = resolvedParams.category as string | undefined;
  const tagFilter = resolvedParams.tag as string | undefined;
  const pageFilter = resolvedParams.page as string | undefined;
  const sortFilter = resolvedParams.sort as string | undefined;

  if (!token) {
    return (
      <div className="text-center mt-32 animate-fade-in">
        <h2 className="text-4xl font-extrabold text-slate-800 mb-6 tracking-tight">Access Restricted</h2>
        <p className="text-slate-500 mb-8 max-w-sm mx-auto">Please login to view your personal AI-curated expenses.</p>
        <Link href="/login" className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-10 py-3.5 rounded-full font-bold shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:scale-105 transition-all">
          Secure Login
        </Link>
      </div>
    );
  }

  const data = await getExpenses(token, categoryFilter, tagFilter, pageFilter, sortFilter);
  
  const currentPage = data?.data?.page || 1;
  const totalPages = Math.ceil((data?.data?.total || 0) / (data?.data?.limit || 5));

  const getPageUrl = (p: number) => {
    const params = new URLSearchParams();
    if (categoryFilter) params.append('category', categoryFilter);
    if (tagFilter) params.append('tag', tagFilter);
    if (sortFilter) params.append('sort', sortFilter);
    if (p > 1) params.append('page', p.toString());
    return `/expenses?${params.toString()}`;
  };

  const getSortUrl = (field: string) => {
    const params = new URLSearchParams();
    if (categoryFilter) params.append('category', categoryFilter);
    if (tagFilter) params.append('tag', tagFilter);
    
    let nextSort = field;
    if (sortFilter === field) nextSort = `-${field}`; // switch to descending
    else if (sortFilter === `-${field}`) nextSort = field; // optionally toggle back
    
    if (nextSort) params.append('sort', nextSort);
    return `/expenses?${params.toString()}`;
  };

  const renderSortIndicator = (field: string) => {
    if (sortFilter === field) return <ArrowUp size={16} strokeWidth={3} className="ml-1.5 text-indigo-500 shrink-0" />;
    if (sortFilter === `-${field}`) return <ArrowDown size={16} strokeWidth={3} className="ml-1.5 text-indigo-500 shrink-0" />;
    // Default backend sorting is date desc, explicitly show it if neither are touched on date
    if (!sortFilter && field === 'date') return <ArrowDown size={16} strokeWidth={3} className="ml-1.5 text-indigo-500 shrink-0" />;
    return <ArrowUpDown size={16} strokeWidth={2.5} className="ml-1.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />;
  };

  const expenses = (data?.data?.expenses || []).map((exp: any) => {
    let parsedTags = [];
    try {
      parsedTags = Array.isArray(exp.tags) ? exp.tags : (typeof exp.tags === 'string' ? JSON.parse(exp.tags || '[]') : []);
    } catch (e) {}
    return { ...exp, tags: parsedTags };
  });

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
            <History className="text-indigo-500" strokeWidth={2.5} size={32} />
            Transaction History
          </h1>
          <p className="text-slate-500 mt-2 font-medium">Review and manage your categorized expenses.</p>
        </div>
        
        <div className="flex gap-3">
          <DownloadCsvButton />
          
          <Link href="/expenses/create" 
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition-transform hover:-translate-y-0.5 whitespace-nowrap">
            <Sparkles size={18} />
            New Expense
          </Link>
        </div>
      </div>

      <ExpenseFilters defaultCategory={categoryFilter || ''} defaultTag={tagFilter || ''} />

      <div className="bg-white/70 backdrop-blur-xl shadow-xl shadow-slate-200/50 border border-white rounded-[2rem] overflow-hidden">
        {expenses.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="text-slate-400" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No expenses found</h3>
            <p className="text-slate-500 max-w-sm mx-auto">You haven't tracked any expenses yet. Add your first transaction to see the AI magic!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500 font-bold border-b border-slate-100 select-none">
                  <th className="px-8 py-5 group cursor-pointer hover:bg-slate-100 transition-colors">
                    <Link href={getSortUrl('date')} className="flex items-center">Date {renderSortIndicator('date')}</Link>
                  </th>
                  <th className="px-8 py-5 group cursor-pointer hover:bg-slate-100 transition-colors">
                    <Link href={getSortUrl('title')} className="flex items-center">Transaction Details {renderSortIndicator('title')}</Link>
                  </th>
                  <th className="px-8 py-5 group cursor-pointer hover:bg-slate-100 transition-colors">
                    <Link href={getSortUrl('category')} className="flex items-center">AI Category {renderSortIndicator('category')}</Link>
                  </th>
                  <th className="px-8 py-5 group cursor-pointer hover:bg-slate-100 transition-colors">
                    <Link href={getSortUrl('amount')} className="flex items-center">Amount {renderSortIndicator('amount')}</Link>
                  </th>
                  <th className="px-8 py-5 text-right flex justify-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((expense: any) => (
                <ExpenseRow key={expense.id} expense={expense} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {expenses.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center px-8 py-5 border-t border-slate-200/60 bg-slate-50/50 gap-4">
            <div className="text-sm text-slate-500 font-medium">
              Showing page <span className="font-bold text-slate-800 px-1">{currentPage}</span> of <span className="font-bold text-slate-800 px-1">{Math.max(1, totalPages)}</span>
            </div>
            <div className="flex gap-2">
              {currentPage > 1 ? (
                <Link href={getPageUrl(currentPage - 1)} className="px-5 py-2 border border-slate-200 bg-white text-slate-600 rounded-xl hover:bg-slate-50 hover:text-indigo-600 font-bold transition-colors shadow-sm">
                  Previous
                </Link>
              ) : (
                <button disabled className="px-5 py-2 border border-transparent bg-slate-100 text-slate-400 rounded-xl font-bold cursor-not-allowed">
                  Previous
                </button>
              )}
              
              {currentPage < totalPages ? (
                <Link href={getPageUrl(currentPage + 1)} className="px-5 py-2 border border-slate-200 bg-white text-slate-600 rounded-xl hover:bg-slate-50 hover:text-indigo-600 font-bold transition-colors shadow-sm">
                  Next
                </Link>
              ) : (
                <button disabled className="px-5 py-2 border border-transparent bg-slate-100 text-slate-400 rounded-xl font-bold cursor-not-allowed">
                  Next
                </button>
              )}
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
