import { useState } from 'react';
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import {
  LayoutDashboard, Ticket, Monitor, Shield, Users, ChevronLeft, ChevronRight,
  LogOut, Scale, Menu, X, BookOpen, Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  requiredFunction?: string;
}

const NAV_SECTIONS = [
  {
    label: 'Principal',
    items: [
      { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
      { to: '/casos', label: 'Casos', icon: <Ticket size={18} /> },
    ] as NavItem[],
  },
  {
    label: 'Inventario',
    items: [
      { to: '/equipos', label: 'Equipos', icon: <Monitor size={18} /> },
    ] as NavItem[],
  },
  {
    label: 'Administración',
    items: [
      { to: '/seguridad/usuarios', label: 'Usuarios', icon: <Users size={18} />, requiredFunction: 'ADMIN' },
      { to: '/seguridad/roles', label: 'Roles', icon: <Shield size={18} />, requiredFunction: 'ADMIN' },
      { to: '/organizacion', label: 'Organización', icon: <Building2 size={18} />, requiredFunction: 'ADMIN' },
    ] as NavItem[],
  },
];

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export { ProtectedRoute };

export default function MainLayout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <aside className={cn('sidebar', collapsed && 'sidebar--collapsed')}>
      {/* Logo */}
      <div className="sidebar__logo">
        <Scale size={24} strokeWidth={1.5} />
        {!collapsed && (
          <div className="sidebar__logo-text">
            <span className="sidebar__logo-title">Mesa de Ayuda</span>
            <span className="sidebar__logo-sub">Poder Judicial</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {NAV_SECTIONS.map(section => {
          const visibleItems = section.items.filter(
            item => !item.requiredFunction || hasRole(item.requiredFunction)
          );
          if (!visibleItems.length) return null;
          return (
            <div key={section.label} className="sidebar__section">
              {!collapsed && <span className="sidebar__section-label">{section.label}</span>}
              {visibleItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn('sidebar__link', isActive && 'sidebar__link--active')
                  }
                  title={collapsed ? item.label : undefined}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="sidebar__link-icon">{item.icon}</span>
                  {!collapsed && <span className="sidebar__link-label">{item.label}</span>}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* User + collapse */}
      <div className="sidebar__footer">
        <div className="sidebar__user">
          <div className="sidebar__avatar">
            {user?.nombreCompleto?.charAt(0).toUpperCase() ?? '?'}
          </div>
          {!collapsed && (
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{user?.nombreCompleto ?? user?.username}</span>
              <span className="sidebar__user-username">@{user?.username}</span>
            </div>
          )}
          <button
            className="sidebar__logout-btn"
            onClick={handleLogout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={16} />
          </button>
        </div>
        <button
          className="sidebar__collapse-btn"
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && <span>Colapsar</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <div className={cn('app-shell', collapsed && 'app-shell--collapsed')}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} aria-hidden />
      )}

      {/* Desktop sidebar */}
      <div className="sidebar-wrapper desktop-only">
        {sidebarContent}
      </div>

      {/* Mobile sidebar */}
      <div className={cn('sidebar-wrapper mobile-only', mobileOpen && 'sidebar-wrapper--open')}>
        {sidebarContent}
      </div>

      {/* Main content */}
      <div className="main-content">
        {/* Mobile header */}
        <header className="mobile-header mobile-only">
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Menú"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Scale size={20} strokeWidth={1.5} />
            <span style={{ fontWeight: 600 }}>Mesa de Ayuda</span>
          </div>
          <div style={{ width: 36 }} />
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
