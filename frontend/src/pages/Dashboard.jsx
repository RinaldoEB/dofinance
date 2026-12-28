import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency, formatPercent } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { transactionAPI } from '../services/api';
import {
  Line,
  Doughnut,
} from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('all');

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { padding: 20, font: { size: 12 } } },
    },
    cutout: '70%',
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { display: false } },
      x: { grid: { display: false } },
    },
  };

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, transactionsRes, categoryRes, trendsRes] = await Promise.all([
        transactionAPI.summary({ startDate: dateFilter === 'month' ? getMonthStart() : undefined, endDate: dateFilter === 'month' ? getMonthEnd() : undefined }),
        transactionAPI.list({ limit: 5 }),
        transactionAPI.byCategory({ startDate: dateFilter === 'month' ? getMonthStart() : undefined, endDate: dateFilter === 'month' ? getMonthEnd() : undefined }),
        transactionAPI.monthlyTrends({ months: 6 }),
      ]);

      setSummary(summaryRes.data);
      setRecentTransactions(transactionsRes.data.transactions);
      setCategoryData(categoryRes.data.data);
      setTrendData(trendsRes.data.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getMonthStart = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  };

  const getMonthEnd = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dateFilter]);

  const total = summary.totalIncome + summary.totalExpense || 1;
  const doughnutChartData = {
    labels: ['Pemasukan', 'Pengeluaran'],
    datasets: [{
      data: [summary.totalIncome, summary.totalExpense],
      backgroundColor: ['#10b981', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 20,
    }],
  };

  const trendChartData = {
    labels: trendData.map((t) => t.month),
    datasets: [
      {
        label: 'Pemasukan',
        data: trendData.filter((t) => t.type === 'income').map((t) => parseFloat(t.total || 0)),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Pengeluaran',
        data: trendData.filter((t) => t.type === 'expense').map((t) => parseFloat(t.total || 0)),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <p className="mt-4 text-slate-600">Memuat data...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dasbor</h1>
          <p className="text-slate-600">Ringkasan keuangan Anda</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100">
            Semua waktu
          </button>
          <button
            onClick={() => setDateFilter('month')}
            className={`px-3 py-1.5 text-sm rounded-lg text-slate-700 hover:bg-slate-100 ${dateFilter === 'month' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200'}`}
          >
            Bulan ini
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Saldo Total</p>
              <p className="text-2xl font-bold text-slate-900">{formatCurrency(summary.balance)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
              <span className="text-sm font-bold">Σ</span>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Pemasukan</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalIncome)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
              <span className="text-sm font-bold">+</span>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Pengeluaran</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.totalExpense)}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
              <span className="text-sm font-bold">−</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Trend Keuangan (6 Bulan Terakhir)</h3>
            <div className="h-64 w-full">
              <Line data={trendChartData} options={lineOptions} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Distribusi</h3>
            <div className="h-64 w-full">
              <Doughnut data={doughnutChartData} options={doughnutOptions} />
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  Pemasukan
                </span>
                <span className="text-sm font-medium">{formatCurrency(summary.totalIncome)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  Pengeluaran
                </span>
                <span className="text-sm font-medium">{formatCurrency(summary.totalExpense)}</span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <span className="text-sm text-slate-500">Rasio Pengeluaran</span>
                <span className="text-sm font-medium text-slate-900">
                  {formatPercent((summary.totalExpense / total) * 100)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Transaksi Terkini</h3>
          <Link to="/transaksi" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            Lihat semua
          </Link>
        </div>
        <div className="card overflow-hidden">
          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              Belum ada transaksi. Mulai tambahkan transaksi pertama Anda.
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Tanggal</th>
                  <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Kategori</th>
                  <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatDate(tx.transaction_date)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 font-medium">{tx.category_name}</td>
                    <td className="px-4 py-3 text-sm font-medium text-right">
                      {tx.type === 'income' ? (
                        <span className="text-green-600">+{formatCurrency(tx.amount)}</span>
                      ) : (
                        <span className="text-red-600">−{formatCurrency(tx.amount)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
