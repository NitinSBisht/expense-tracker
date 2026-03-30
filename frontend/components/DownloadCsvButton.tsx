'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import Cookies from 'js-cookie';
import { useSearchParams } from 'next/navigation';

export default function DownloadCsvButton() {
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();

  const handleDownload = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      
      // Clone search params and append download=csv
      const params = new URLSearchParams(searchParams.toString());
      params.append('download', 'csv');
      
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/expenses?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (!res.ok) throw new Error('Failed to download CSV');

      // Convert response to blob and trigger download natively in the browser!
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'expenses_export.csv');
      document.body.appendChild(link);
      link.click();
      
      // Cleanup browser object
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Error downloading CSV');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleDownload}
      disabled={loading}
      className={`flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-bold transition-all shadow-sm ${loading ? 'opacity-70 pointer-events-none' : ''}`}
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-700 rounded-full animate-spin" />
      ) : (
        <Download size={18} />
      )}
      Export CSV
    </button>
  );
}
