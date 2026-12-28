import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, formatDateInput } from '../utils/formatDate';
import { transactionAPI, categoryAPI } from '../services/api';
import { Plus, Search, Filter, Trash2, Edit2, Calendar, ArrowLeft, ArrowRight } from 'lucide-react';
import Modal from '../components/Modal';

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ type: '', categoryId: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ categoryId: '', type: 'expense', amount: '', description: '', transactionDate: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (filters.type) params.type = filters.type;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const [txRes, catRes] = await Promise.all([
        transactionAPI.list(params),
        categoryAPI.list(),
      ]);
      setTransactions(txRes.data.transactions);
      setCategories(catRes.data.categories);
      setPagination(txRes.data.pagination);
    } catch (err) {
      console.error('fetchData error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters, pagination.page]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editMode) {
        await transactionAPI.update(editingId, formData);
      } else {
        await transactionAPI.create(formData);
      }
      setOpenModal(false);
      setEditMode(false);
      setEditingId(null);
      setFormData({ categoryId: '', type: 'expense', amount: '', description: '', transactionDate: '' });
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan transaksi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus transaksi ini?')) return;
    try {
      await transactionAPI.delete(id);
      fetchData();
    } catch (err) {
      alert('Gagal menghapus transaksi.');
    }
  };

  const handleEdit = (tx) => {
    setEditMode(true);
    setEditingId(tx.id);
    setFormData({
      categoryId: tx.category_id,
      type: tx.type,
      amount: tx.amount,
      description: tx.description || '',
      transactionDate: formatDateInput(tx.transaction_date),
    });
    setOpenModal(true);
  };

  const totalPages = pagination.totalPages || 1;

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transaksi</h1>
          <p className="text-slate-600">Kelola semua pemasukan dan pengeluaran Anda</p>
        </div>
        <button
          onClick={() => {
            setEditMode(false);
            setEditingId(null);
            setFormData({ categoryId: '', type: 'expense', amount: '', description: '', transactionDate: '' });
            setOpenModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Tambah Transaksi
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Filter size={18} className="text-slate-500" />
          <button className="text-sm font-medium text-slate-600 hover:text-indigo-600">Filter</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Tipe</label>
            <select
              className="select-field"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">Semua</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Kategori</label>
            <select className="select-field" value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}>
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Dari Tanggal</label>
            <input type="date" className="input-field" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Sampai Tanggal</label>
            <input type="date" className="input-field" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Tanggal</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Kategori</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Deskripsi</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-right">Jumlah</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Memuat...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Tidak ada transaksi yang cocok.</td></tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-600">{formatDate(tx.transaction_date)}</td>
                    <td className="px-4 py-3 text-sm text-slate-900 font-medium">{tx.category_name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{tx.description || '-'}</td>
                    <td className="px-4 py-3 text-sm font-medium text-right">
                      {tx.type === 'income' ? (
                        <span className="text-green-600">+{formatCurrency(tx.amount)}</span>
                      ) : (
                        <span className="text-red-600">−{formatCurrency(tx.amount)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleEdit(tx)} className="text-indigo-600 hover:text-indigo-800 text-sm">Edit</button>
                      <button onClick={() => handleDelete(tx.id)} className="ml-3 text-red-600 hover:text-red-800 text-sm">Hapus</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Menampilkan {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total} data
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => pagination.page > 1 && setPagination({ ...pagination, page: pagination.page - 1 })}
              disabled={pagination.page === 1}
              className="p-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowLeft size={16} />
            </button>
            <span className="px-2 py-1 text-sm text-slate-700 font-medium">{pagination.page} / {totalPages}</span>
            <button
              onClick={() => pagination.page < totalPages && setPagination({ ...pagination, page: pagination.page + 1 })}
              disabled={pagination.page >= totalPages}
              className="p-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        title={editMode ? 'Edit Transaksi' : 'Tambah Transaksi'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Kategori</label>
                <select
                  className="select-field"
                  value={formData.categoryId}
                  onChange={(e) => {
                    const cat = categories.find((c) => c.id === parseInt(e.target.value, 10));
                    setFormData({ ...formData, categoryId: e.target.value, type: cat ? cat.type : formData.type });
                  }}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 uppercase">Tipe</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFormData({ ...formData, type: 'income' })}
                      className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        formData.type === 'income'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      Pemasukan
                    </button>
                    <button
                      onClick={() => setFormData({ ...formData, type: 'expense' })}
                      className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        formData.type === 'expense'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      Pengeluaran
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Jumlah (Rp)</label>
                <input
                  type="number"
                  className="input-field"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Deskripsi</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Catatan transaksi..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Tanggal</label>
                <input
                  type="date"
                  className="input-field"
                  value={formData.transactionDate}
                  onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })}
                  required
                />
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

export default Transactions;
