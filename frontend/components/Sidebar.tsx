'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { LayoutDashboard, Receipt, PlusCircle, LogOut, Flame } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    Cookies.remove('token');
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard, exact: true },
    { label: 'All Expenses', href: '/expenses', icon: Receipt, exact: true },
    { label: 'New AI Expense', href: '/expenses/create', icon: PlusCircle, exact: false },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-950 border-r border-slate-900/80 flex-col justify-between text-slate-400 shadow-2xl relative z-40">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="p-8 flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/30">
              <Flame size={24} />
            </div>
            <span className="text-xl font-bold text-white tracking-widest uppercase">Expenses</span>
          </div>

          <nav className="px-5 mt-4 space-y-2">
            {navItems.map((item) => {
              const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl transition-all duration-300 ${isActive
                      ? 'bg-gradient-to-r from-indigo-500/15 to-purple-500/5 text-indigo-300 font-semibold border border-indigo-500/30 shadow-lg shadow-indigo-500/5'
                      : 'hover:bg-slate-900 hover:text-slate-200 border border-transparent'
                    }`}
                >
                  <item.icon size={20} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-5 mb-4 relative z-10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3.5 w-full px-4 py-3.5 rounded-xl transition-all duration-300 hover:bg-rose-500/10 hover:text-rose-400 font-medium border border-transparent hover:border-rose-500/20 group"
          >
            <LogOut size={20} className="text-rose-500/60 group-hover:text-rose-400 transition-colors" />
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-slate-950/95 backdrop-blur-xl border-t border-slate-900/80 z-50 flex items-center justify-around px-2 py-3 pb-safe shadow-2xl">
        {navItems.map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 ${isActive ? 'text-indigo-400 font-bold' : 'text-slate-500 hover:text-slate-300'
                }`}
            >
              <div className={`${isActive ? 'bg-indigo-500/10 p-1.5 rounded-lg' : 'p-1.5'}`}>
                <item.icon size={22} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
              </div>
              <span className="text-[10px] mt-1 tracking-wide uppercase">
                {item.label === 'New AI Expense' ? 'Add' : item.label.split(' ')[0]}
              </span>
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 text-rose-500/70 hover:text-rose-400"
        >
          <div className="p-1.5">
            <LogOut size={22} />
          </div>
          <span className="text-[10px] mt-1 tracking-wide uppercase">Logout</span>
        </button>
      </nav>
    </>
  );
}

