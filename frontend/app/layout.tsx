import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'AI Expense Tracker',
  description: 'AI powered expense tracking application',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen flex selection:bg-indigo-500/30">
        {token ? (
          <div className="flex w-full h-screen overflow-hidden bg-slate-50">
            <Sidebar />
            <main className="flex-1 overflow-y-auto px-6 pt-10 pb-28 md:px-12 md:py-16">
              <div className="max-w-6xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        ) : (
          <div className="flex flex-col w-full min-h-screen">
            <Navbar />
            <main className="flex-1 container mx-auto px-4 py-12 md:py-20">
              <div className="max-w-4xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        )}
      </body>
    </html>
  );
}
