import { cookies } from 'next/headers';
import ClientChart from './ClientChart';

async function getSummary(token: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/expenses/summary`, {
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


export default async function ExpenseSummary() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) return <p className="text-gray-500">Please login to see summary</p>;

  const data = await getSummary(token);
  
  if (!data || !data.data) {
    return <p className="text-gray-500">Failed to load summary</p>;
  }

  const { totalSpent, categorySummary } = data.data;

  const chartData = Object.entries(categorySummary).map(([name, value]) => ({
    name,
    value
  }));

  if (chartData.length === 0) {
    return <p className="text-gray-500">No expenses recorded yet.</p>;
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-center">
      <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 p-8 rounded-3xl text-center md:text-left border border-indigo-100/60 shadow-inner group">
        <div className="flex items-center gap-3 justify-center md:justify-start mb-3">
          <div className="bg-white p-2.5 rounded-2xl shadow-sm text-indigo-500 group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
          </div>
          <h3 className="text-sm tracking-widest uppercase font-bold text-indigo-900/60">Total AI Spend</h3>
        </div>
        <p className="text-5xl font-black text-indigo-950 mt-1 tracking-tight">
          ${totalSpent.toFixed(2)}
        </p>
      </div>
      
      <div className="h-72 w-full p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
        <ClientChart data={chartData} />
      </div>
    </div>
  );
}


