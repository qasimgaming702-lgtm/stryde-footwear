import React, { useState } from 'react';
import { NavLink, Link, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Boxes,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ title, subtitle, actions, children }) {
  const { admin, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="admin-shell align-items-center justify-content-center">
        <div className="text-lime fw-bold" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.16em' }}>
          LOADING STRYDE ADMIN...
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-brand d-flex justify-content-between align-items-center">
          <div>
            <div className="stryde-logo text-white" style={{ fontSize: '1.3rem' }}>
              STRYDE <span className="stryde-logo-dot" />
            </div>
            <div className="small text-lime mt-1" style={{ fontSize: '0.65rem', letterSpacing: '0.18em', fontFamily: 'var(--font-heading)' }}>
              COMMAND CENTER
            </div>
          </div>
          <button type="button" className="btn btn-sm text-white d-lg-none p-0" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top border-secondary border-opacity-25">
          <Link to="/" target="_blank" className="admin-nav-link mb-1">
            <ExternalLink size={16} /> View Storefront
          </Link>
          <button type="button" onClick={handleLogout} className="admin-nav-link w-100 border-0 bg-transparent text-start text-danger">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button type="button" className="btn btn-sm btn-outline-light d-lg-none rounded-0" onClick={() => setSidebarOpen(true)}>
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="h5 mb-0 text-white fw-bold text-uppercase text-truncate" style={{ fontFamily: 'var(--font-display)' }}>{title}</h1>
              {subtitle && <div className="small text-secondary text-truncate">{subtitle}</div>}
            </div>
          </div>
          <div className="d-flex align-items-center gap-3">
            {actions}
            <div className="d-none d-md-block text-end">
              <div className="small fw-bold text-white">{admin.name}</div>
              <div className="text-secondary" style={{ fontSize: '0.7rem' }}>{admin.email}</div>
            </div>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
