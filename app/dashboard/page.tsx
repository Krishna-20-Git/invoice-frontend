'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { motion } from 'framer-motion';

interface Invoice {
  id: string;
  companyName: string;
  amount: number;
  status: string;
  createdAt: string;
}

interface Stats {
  totalInvoices: number;
  done: number;
  processing: number;
  pending: number;
  successRate: string;
}

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [token, setToken] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (!savedToken) {
      router.push('/login');
      return;
    }
    setToken(savedToken);

    const fetchData = async () => {
      try {
        const h = { Authorization: `Bearer ${savedToken}` };
        const [invoiceRes, statsRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/invoices`, { headers: h }),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats`, { headers: h })
        ]);
        setInvoices(invoiceRes.data);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Fetch error:', err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const savedToken = localStorage.getItem('token');
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/invoices/upload-csv`,
        formData,
        { headers: { Authorization: `Bearer ${savedToken}`, 'Content-Type': 'multipart/form-data' } }
      );
      setMessage(`✅ ${res.data.message}`);
    } catch {
      setMessage('❌ Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const statusColor = (status: string) => {
    if (status === 'DONE') return '#22c55e';
    if (status === 'PROCESSING') return '#f59e0b';
    return '#64748b';
  };

  const statusBg = (status: string) => {
    if (status === 'DONE') return 'rgba(34,197,94,0.1)';
    if (status === 'PROCESSING') return 'rgba(245,158,11,0.1)';
    return 'rgba(100,116,139,0.1)';
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', padding: '24px' }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}
      >
        <div>
          <h1 style={{ color: '#f1f5f9', fontSize: '24px', fontWeight: '700', margin: 0 }}>
            Invoice Engine
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0 0', fontSize: '14px' }}>Dashboard</p>
        </div>
        <button
          onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
          style={{
            backgroundColor: '#1e293b', color: '#94a3b8',
            border: '1px solid #334155', borderRadius: '8px',
            padding: '8px 16px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          Sign Out
        </button>
      </motion.div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Total Invoices', value: stats.totalInvoices, color: '#3b82f6' },
            { label: 'Completed', value: stats.done, color: '#22c55e' },
            { label: 'Processing', value: stats.processing, color: '#f59e0b' },
            { label: 'Success Rate', value: stats.successRate, color: '#8b5cf6' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{
                backgroundColor: '#1e293b', borderRadius: '12px',
                padding: '20px', border: '1px solid #334155'
              }}
            >
              <p style={{ color: '#64748b', fontSize: '13px', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {stat.label}
              </p>
              <p style={{ color: stat.color, fontSize: '32px', fontWeight: '700', margin: 0 }}>
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        style={{
          backgroundColor: '#1e293b', borderRadius: '12px',
          padding: '24px', border: '2px dashed #334155',
          marginBottom: '24px', textAlign: 'center'
        }}
      >
        <p style={{ color: '#94a3b8', marginBottom: '16px', fontSize: '15px' }}>
          Upload CSV to process bulk invoices
        </p>
        <label style={{
          display: 'inline-block',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          color: 'white', padding: '10px 24px',
          borderRadius: '8px', cursor: 'pointer',
          fontWeight: '600', fontSize: '14px'
        }}>
          {uploading ? 'Uploading...' : '📂 Choose CSV File'}
          <input type="file" accept=".csv" onChange={handleUpload} style={{ display: 'none' }} />
        </label>
        {message && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ color: '#94a3b8', marginTop: '12px', fontSize: '14px' }}>
            {message}
          </motion.p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', overflow: 'hidden' }}
      >
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #334155' }}>
          <h2 style={{ color: '#f1f5f9', fontSize: '16px', fontWeight: '600', margin: 0 }}>
            Invoices ({invoices.length})
          </h2>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#0f172a' }}>
                {['Company', 'Amount', 'Status', 'Created'].map(h => (
                  <th key={h} style={{
                    padding: '12px 24px', textAlign: 'left',
                    color: '#64748b', fontSize: '12px',
                    fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px'
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice, i) => (
                <motion.tr
                  key={invoice.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  style={{ borderTop: '1px solid #334155' }}
                >
                  <td style={{ padding: '14px 24px', color: '#f1f5f9', fontSize: '14px' }}>
                    {invoice.companyName}
                  </td>
                  <td style={{ padding: '14px 24px', color: '#f1f5f9', fontSize: '14px' }}>
                    ${invoice.amount.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 24px' }}>
                    <span style={{
                      backgroundColor: statusBg(invoice.status),
                      color: statusColor(invoice.status),
                      padding: '4px 12px', borderRadius: '20px',
                      fontSize: '12px', fontWeight: '600'
                    }}>
                      {invoice.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 24px', color: '#64748b', fontSize: '13px' }}>
                    {new Date(invoice.createdAt).toLocaleDateString()}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}