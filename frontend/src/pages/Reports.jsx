import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency, formatPercent } from '../utils/formatCurrency';
import { transactionAPI } from '../services/api';
import {
  Bar,
  Pie,
} from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const Reports = () => {
  const { user } = useAuth();
  const [categoryData, setCategoryData] = useState([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ startDate: '', endDate: '' });

  const fetchReports = async () => {
    try {
      const [catRes, sumRes] = await Promise.all([
        transactionAPI.byCategory(filters),
        transactionAPI.summary(filters),
      ]);
      setCategoryData(catRes.data.data);
      setSummary(sumRes.data);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
  }
  };

  useEffect(() => {
    fetchReports();
  }, [filters.startDate, filters.endDate]);

  const total = summary.totalIncome + summary.totalExpense || 1;
  const incomePct = ((summary.totalIncome / total) * 100).toFixed(1);
  const expensePct = ((summary.totalExpense / total) * 100).toFixed(1);

  const barChartData = {
    labels: ['Pemasukan', 'Pengeluaran'],
    datasets: [{
      label: 'Jumlah (Rp)',
      data: [summary.totalIncome, summary.totalExpense],
      backgroundColor: ['#10b981', '#ef4444'],
      borderRadius: 6,
    }],
  };

  const pieChartData = {
    labels: categoryData.map((c) => c.name),
    datasets: [{
      data: categoryData.map((c) => parseFloat(c.total || 0)),
      backgroundColor: categoryData.map((_, i) => {
        const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6'];
        return colors[i % colors.length];
      }),
    }],
  };

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <p className="mt-4 text-slate-600">Memuat laporan...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan Keuangan</h1>
          <p className="text-slate-600">Analisis pemasukan dan pengeluaran per kategori</p>
        </div>
        <div className="flex gap-3">
          <input
            type="date"
            className="input-field"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <input
            type="date"
            className="input-field"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <p className="text-sm text-slate-500">Total Pemasukan</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalIncome)}</p>
          <p className="text-xs text-slate-500 mt-1">{incomePct}% dari total</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Total Pengeluaran</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.totalExpense)}</p>
          <p className="text-xs text-slate-500 mt-1">{expensePct}% dari total</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Saldo Bersih</p>
          <p className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(summary.balance)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - Income vs Expense */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Pemasukan vs Pengeluaran</h3>
          <div className="h-80 w-full">
            <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-green-50 border border-green-100">
              <p className="text-xs text-green-600 uppercase font-medium">Total Pemasukan</p>
              <p className="text-lg font-bold">{formatCurrency(summary.totalIncome)}</p>
            </div>
            <div className="p-3 rounded-lg bg-red-50 border border-red-100">
              <p className="text-xs text-red-600 uppercase font-medium">Total Pengeluaran</p>
              <p className="text-lg font-bold">{formatCurrency(summary.totalExpense)}</p>
            </div>
          </div>
        </div>

        {/* Pie Chart - Category Breakdown */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Distribusi per Kategori</h3>
          <div className="h-80 w-full">
            <Pie data={pieChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { padding: 15, font: { size: 12 } } } } }} />
          </div>
          <div className="mt-4 max-h-60 overflow-y-auto">
            {categoryData.length === 0 ? (
              <p className="text-sm text-slate-500 text-center">Tidak ada data transaksi dalam rentang tanggal ini.</p>
            ) : (
              categoryData.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between py-2 border-b border-slate-50">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }}></span>
                    <span className="text-sm text-slate-700">{cat.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-900">{formatCurrency(parseFloat(cat.total || 0))}</p>
                    <p className="text-xs text-slate-500">{cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
