import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, formatDateInput } from '../utils/formatDate';
import { budgetAPI, categoryAPI } from '../services/api';
import { Plus, Trash2, Edit2, Wallet, Percent, CalendarRange, AlertTriangle, Clock } from 'lucide-react';
import Modal from '../components/Modal';

const Budgets = () => {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [utilization, setUtilization] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ categoryId: '', amount: '', startDate: '', endDate: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dateFilter, setDateFilter] = useState({ startDate: '', endDate: '' });

  const fetchData = async () => {
    try {
      const [budgetRes, catRes, utilRes] = await Promise.all([
        budgetAPI.list(),
        categoryAPI.list(),
        budgetAPI.utilization(dateFilter),
      ]);
      setBudgets(budgetRes.data.budgets);
      setCategories(catRes.data.categories);
      setUtilization(utilRes.data.data);
    } catch (err) {
      console.error('Failed to fetch budget data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [dateFilter.startDate, dateFilter.endDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editMode) {
        await budgetAPI.update(editingId, formData);
      } else {
        await budgetAPI.create(formData);
      }
      setOpenModal(false);
      setEditMode(false);
      setEditingId(null);
      setFormData({ categoryId: '', amount: '', startDate: '', endDate: '' });
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan anggaran.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus anggaran ini?')) return;
    try {
      await budgetAPI.delete(id);
      fetchData();
    } catch (err) {
      alert('Gagal menghapus anggaran.');
    }
  };

  const handleEdit = (budget) => {
    setEditMode(true);
    setEditingId(budget.id);
    setFormData({
      categoryId: budget.category_id,
      amount: budget.amount,
      startDate: formatDateInput(budget.start_date),
      endDate: formatDateInput(budget.end_date),
    });
    setOpenModal(true);
  };

  const getUtilizationForCategory = (categoryId) => {
    return utilization.find((u) => u.category.id === categoryId);
  };

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Anggaran</h1>
          <p className="text-slate-600">Pantau dan kelola batas pengeluaran per kategori</p>
        </div>
        <button
          onClick={() => {
            setEditMode(false);
            setFormData({ categoryId: '', amount: '', startDate: '', endDate: '' });
            setOpenModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Tambah Anggaran
        </button>
      </div>

      {/* Date filter */}
      <div className="card mb-6">
        <div className="flex items-center gap-4 p-4 border-b border-slate-100">
          <CalendarRange size={18} className="text-slate-500" />
          <div className="flex gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">Dari:</span>
              <input
                type="date"
                className="input-field"
                value={dateFilter.startDate}
                onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">Sampai:</span>
              <input
                type="date"
                className="input-field"
                value={dateFilter.endDate}
                onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
              />
            </div>
            <button onClick={fetchData} className="btn-secondary px-4">Terapkan</button>
          </div>
        </div>
      </div>

      {/* Utilization Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card">
          <p className="text-sm text-slate-500 mb-1">Total Anggaran Aktif</p>
          <p className="text-xl font-bold text-slate-900">{budgets.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500 mb-1">Melebihi Batas</p>
          <p className="text-xl font-bold text-red-600">
            {utilization.filter((u) => u.exceeded).length}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500 mb-1">Peringatan (80%+)</p>
          <p className="text-xl font-bold text-yellow-600">
            {utilization.filter((u) => u.warning).length}
          </p>
        </div>
      </div>

      {/* Budgets List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Kategori</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-right">Batas Anggaran</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-right">Terpakai</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-right">Sisa</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-center">Penggunaan</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-center">Periode</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">Memuat...</td></tr>
              ) : budgets.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">Belum ada anggaran. Buat anggaran pertama Anda.</td></tr>
              ) : (
                budgets.map((budget) => {
                  const util = getUtilizationForCategory(budget.category_id);
                  const totalLimit = util ? util.totalLimit : 0;
                  const totalSpent = util ? util.totalSpent : 0;
                  const pct = util ? util.utilization : 0;
                  const exceeded = util ? util.exceeded : false;
                  const warning = util ? util.warning : false;

                  const barColor = exceeded ? 'bg-red-500' : warning ? 'bg-yellow-500' : 'bg-indigo-600';

                  return (
                    <tr key={budget.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-900 font-medium">{budget.category_name}</td>
                      <td className="px-4 py-3 text-sm text-right font-medium">{formatCurrency(totalLimit || budget.amount)}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={exceeded ? 'text-red-600 font-medium' : 'text-slate-600'}>
                          {formatCurrency(totalSpent)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right">
                        <span className={totalSpent > totalLimit ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
                          {formatCurrency(Math.max(0, totalLimit - totalSpent))}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                            style={{ width: Math.min(100, pct) + '%' }}
                          ></div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{pct.toFixed(0)}%</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {formatDate(budget.start_date)} – {formatDate(budget.end_date)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => handleEdit(budget)} className="text-indigo-600 hover:text-indigo-800 text-sm mr-3">Edit</button>
                        <button onClick={() => handleDelete(budget.id)} className="text-red-600 hover:text-red-800 text-sm">Hapus</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        title={editMode ? 'Edit Anggaran' : 'Tambah Anggaran'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Kategori</label>
                <select className="select-field" value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Batas Anggaran (Rp)</label>
                <input
                  type="number"
                  className="input-field"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Tanggal Mulai</label>
                  <input
                    type="date"
                    className="input-field"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Tanggal Berakhir</label>
                  <input
                    type="date"
                    className="input-field"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
                  {formError}
                </div>
              )}

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="btn-secondary flex-1"
                >
                  Batal
                </button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
};

export default Budgets;
