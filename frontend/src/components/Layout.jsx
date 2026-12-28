import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

// Restores the default scroll position on every route change so a page
// opened while scrolled down (e.g. a long transaction table) always starts
// at the top instead of inheriting the previous page's scroll offset.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <ScrollToTop />
      {/* transition-all removed: it cross-faded every layout/property change
          over 300ms, which made page navigations look blurry and distorted. */}
      <div className="lg:pl-64">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
