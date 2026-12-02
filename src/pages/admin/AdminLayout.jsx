import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { FiGrid, FiPackage, FiShoppingBag, FiTag, FiSettings, FiLayout, FiMapPin, FiMenu, FiX, FiLogOut, FiHome, FiChevronsLeft, FiChevronsRight, FiMoreHorizontal } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './admin.css';

const navItems = [
  { to: '/admin', icon: FiGrid, label: 'Dashboard' },
  { to: '/admin/products', icon: FiPackage, label: 'Products' },
  { to: '/admin/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/admin/coupons', icon: FiTag, label: 'Coupons' },
  { to: '/admin/landing', icon: FiLayout, label: 'Landing Page' },
  { to: '/admin/branches', icon: FiMapPin, label: 'Branches' },
  { to: '/admin/settings', icon: FiSettings, label: 'Settings' }
];

/* The most used sections get a thumb-reachable bottom bar on phones */
const tabItems = navItems.filter(i => ['/admin', '/admin/orders', '/admin/products', '/admin/coupons'].includes(i.to));

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);   // desktop: icon-only sidebar
  const [drawerOpen, setDrawerOpen] = useState(false); // mobile/tablet: slide-out menu
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'clean-white');
  }, []);

  /* Close the drawer whenever the page changes */
  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  /* Lock background scroll while the drawer is open; Esc closes it */
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') setDrawerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [drawerOpen]);

  const handleLogout = () => { logout(); navigate('/'); };
  /* Treat /admin/ and /admin as the same page */
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const current = navItems.find(i => i.to === path) || navItems[0];
  const isActive = (to) => path === to;

  return (
    <div className={`admin-shell ${collapsed ? 'is-collapsed' : ''}`}>
      {/* Mobile / tablet top bar */}
      <header className="admin-topbar">
        <button className="admin-icon-btn" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-expanded={drawerOpen}>
          <FiMenu size={20} />
        </button>
        <div className="admin-topbar-title">
          <span>Admin</span>
          <strong>{current.label}</strong>
        </div>
        <Link to="/" className="admin-icon-btn" aria-label="View store"><FiHome size={18} /></Link>
      </header>

      {/* Drawer backdrop (mobile / tablet) */}
      <div className={`admin-backdrop ${drawerOpen ? 'open' : ''}`} onClick={() => setDrawerOpen(false)} aria-hidden="true" />

      {/* Sidebar: fixed rail on desktop, slide-out drawer on smaller screens */}
      <aside className={`admin-sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Admin navigation">
        <div className="admin-sidebar-head">
          <span className="admin-brand">Admin Panel</span>
          <button className="admin-icon-btn admin-drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu"><FiX size={18} /></button>
          <button className="admin-icon-btn admin-collapse-btn" onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <FiChevronsRight size={18} /> : <FiChevronsLeft size={18} />}
          </button>
        </div>

        {user && (
          <div className="admin-user">
            <span className="admin-user-avatar">{user.name?.[0]?.toUpperCase() || 'A'}</span>
            <div className="admin-user-text">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        )}

        <nav className="admin-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} title={item.label} className={`admin-nav-link ${isActive(item.to) ? 'active' : ''}`}>
                <Icon size={18} />
                <span className="admin-nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <Link to="/" title="View Store" className="admin-nav-link">
            <FiHome size={17} />
            <span className="admin-nav-label">View Store</span>
          </Link>
          <button onClick={handleLogout} title="Logout" className="admin-nav-link admin-logout">
            <FiLogOut size={17} />
            <span className="admin-nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-content" key={location.pathname}>
          <Outlet />
        </div>
      </main>

      {/* Bottom tab bar (phones) */}
      <nav className="admin-tabbar" aria-label="Quick navigation">
        {tabItems.map(item => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className={isActive(item.to) ? 'active' : ''}>
              <Icon size={19} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button onClick={() => setDrawerOpen(true)} className={!tabItems.some(t => isActive(t.to)) ? 'active' : ''}>
          <FiMoreHorizontal size={19} />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
