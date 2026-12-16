import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  FilePlus2,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { useToast } from '../common/ToastContext';
import { ROLES } from '../../utils/constants';
import { getInitials } from '../../utils/formatters';

function getPageLabel(pathname, role) {
  if (pathname === '/author') return 'Author Dashboard';
  if (pathname === '/author/contents') return 'My Content';
  if (pathname === '/author/contents/new') return 'Create Content';
  if (pathname.endsWith('/edit')) return 'Edit Draft';
  if (pathname.startsWith('/author/contents/')) return 'Content Details';
  if (pathname === '/editor') return 'Editorial Dashboard';
  if (pathname === '/editor/submissions') return 'Review Queue';
  if (pathname.startsWith('/editor/review/')) return 'Editorial Review';
  return role === ROLES.EDITOR ? 'Editorial Workspace' : 'Author Workspace';
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isEditor = user?.role === ROLES.EDITOR;

  const navItems = isEditor
    ? [
        { to: '/editor', label: 'Editorial Dashboard', icon: LayoutDashboard, end: true },
        { to: '/editor/submissions', label: 'Submission Queue', icon: CheckSquare, end: false },
      ]
    : [
        { to: '/author', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/author/contents', label: 'My Content', icon: FileText, end: true },
        { to: '/author/contents/new', label: 'New Content', icon: FilePlus2, end: true },
      ];

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <span className="brand-logo" aria-hidden="true">
              <Layers size={16} />
            </span>
            <span>PublishFlow</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">
            {isEditor ? 'Editorial Desk' : 'Author Studio'}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
            <span style={{ fontSize: 11.5, color: '#94a3b8' }}>Active Role</span>
            <span className="role-pill">{user?.role}</span>
          </div>

          <div className="user-chip">
            <div className="user-avatar" aria-hidden="true">
              {getInitials(user?.name)}
            </div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-email">{user?.email}</div>
            </div>
          </div>

          <button type="button" className="btn btn-secondary logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <span className="topbar-breadcrumb">{getPageLabel(location.pathname, user?.role)}</span>
          </div>

          <div className="topbar-right">
            <span className="topbar-role-badge">{user?.role}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
