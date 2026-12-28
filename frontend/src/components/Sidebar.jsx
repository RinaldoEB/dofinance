import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  FileText,
  PieChart,
  CreditCard,
  List,
  ChevronLeft,
  LogOut,
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dasbor', icon: LayoutDashboard },
  { path: '/transaksi', label: 'Transaksi', icon: FileText },
  { path: '/kategori', label: 'Kategori', icon: List },
  { path: '/anggaran', label: 'Anggaran', icon: PieChart },
  { path: '/laporan', label: 'Laporan', icon: CreditCard },
];

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  // The sidebar stays fixed on every breakpoint so the page content's
  // lg:pl-64 padding (Layout.jsx) lines up correctly: on desktop it is
  // always visible; on mobile it slides out as an overlay drawer.
  const asideClasses = [
    'fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200',
    'transform transition-transform duration-300 ease-in-out lg:fixed lg:inset-y-0 lg:translate-x-0 lg:shadow-sm',
    isOpen ? 'translate-x-0' : '-translate-x-full',
  ].join(' ');

  const isActive = (item) => {
    if (item.path === '/') {
      return (
        location.pathname === '/' ||
        location.pathname === '/dashboard' ||
        location.pathname.startsWith('/dashboard/')
      );
    }
    return location.pathname === item.path;
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside className={asideClasses}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-semibold">DF</span>
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">Dofinance</span>
          </Link>
          <button onClick={onClose} className="lg:hidden text-slate-600 hover:text-slate-900">
            <ChevronLeft size={24} />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} /> Keluar
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
