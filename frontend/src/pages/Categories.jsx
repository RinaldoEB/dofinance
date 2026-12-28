import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { categoryAPI } from '../services/api';
import { Plus, Trash2, Edit2, Wallet, Briefcase, Gift, TrendingUp, Plus as PlusIcon, ShoppingBag, Car, Home, Plug, Tag, Heart, Film, Book } from 'lucide-react';
import Modal from '../components/Modal';

const categoryIcons = {
  'arrow-up': Wallet,
  'briefcase': Briefcase,
  'gift': Gift,
  'trending-up': TrendingUp,
  'plus': PlusIcon,
  'shopping-bag': ShoppingBag,
  'car': Car,
  'home': Home,
  'plug': Plug,
  'tag': Tag,
  'heart': Heart,
  'film': Film,
  'book': Book,
};

const Categories = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', type: 'expense', color: '#3B82F6', icon: 'plus' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCategories = async () => {
    try {
      const res = await categoryAPI.list();
      setCategories(res.data.categories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editMode) {
        await categoryAPI.update(editingId, formData);
      } else {
        await categoryAPI.create(formData);
      }
      setOpenModal(false);
      setEditMode(false);
      setEditingId(null);
      setFormData({ name: '', type: 'expense', color: '#3B82F6', icon: 'plus' });
      fetchCategories();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan kategori.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus kategori ini? Transaksi yang terkait akan kehilangan referensi kategori.')) return;
    setDeletingId(id);
    try {
      await categoryAPI.delete(id);
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus kategori.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (cat) => {
    setEditMode(true);
    setEditingId(cat.id);
    setFormData({
      name: cat.name,
      type: cat.type,
      color: cat.color,
      icon: cat.icon,
    });
    setOpenModal(true);
  };

  const colorClasses = (color) => {
    if (formData.color === color) return 'ring-2 ring-indigo-600';
    return 'border-transparent hover:ring-2';
  };

  return (
    <div className="p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kategori</h1>
          <p className="text-slate-600">Kelola kategori pemasukan dan pengeluaran</p>
        </div>
        <button
          onClick={() => {
            setEditMode(false);
            setFormData({ name: '', type: 'expense', color: '#3B82F6', icon: 'plus' });
            setOpenModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Tambah Kategori
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Nama</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Tipe</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Warna &amp; Ikon</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Sumber</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Memuat...</td></tr>
              ) : categories.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Tidak ada kategori.</td></tr>
              ) : (
                categories.map((cat) => {
                  const Icon = categoryIcons[cat.icon] || Wallet;
                  const isDefault = cat.user_id === null;
                  return (
                    <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-900 font-medium">{cat.name}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${cat.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full" style={{ backgroundColor: cat.color }} />
                          <Icon size={16} className={cat.color} />
                          <span className="text-slate-500 text-xs">{cat.icon}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {isDefault ? 'Sistem (Default)' : 'Pengguna'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {!isDefault && (
                          <button onClick={() => handleEdit(cat)} className="text-indigo-600 hover:text-indigo-800 text-sm mr-3">Edit</button>
                        )}
                        {!isDefault && (
                          <button onClick={() => handleDelete(cat.id)} disabled={deletingId === cat.id} className="text-red-600 hover:text-red-800 text-sm">
                            {deletingId === cat.id ? 'Menghapus...' : 'Hapus'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        title={editMode ? 'Edit Kategori' : 'Tambah Kategori'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Nama Kategori</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Contoh: Makanan, Gaji, Transportasi"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Tipe</label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="income"
                      checked={formData.type === 'income'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    />
                    Pemasukan
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="type"
                      value="expense"
                      checked={formData.type === 'expense'}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    />
                    Pengeluaran
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Warna</label>
                <div className="flex gap-2">
                  {['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#6366F1', '#14B8A6'].map((color) => (
                    <button
                      key={color}
                      onClick={() => setFormData({ ...formData, color })}
                      className={`w-8 h-8 rounded-full border-2 transition-colors ${colorClasses(color)}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Ikon</label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(categoryIcons).map(([name, Icon]) => (
                    <button
                      key={name}
                      onClick={() => setFormData({ ...formData, icon: name })}
                      className={`p-2 rounded-lg border transition-colors ${formData.icon === name ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'}`}
                    >
                      <Icon size={18} />
                    </button>
                  ))}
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

export default Categories;
