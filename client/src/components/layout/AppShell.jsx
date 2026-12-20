import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  GitCommitHorizontal,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCircle2,
  Wrench,
  X,
} from 'lucide-react';
import { useFixIt } from '../../context/FixItContext';
import { AuthModal } from '../AuthModal';

const NAV_ITEMS = [
  { to: '/report', label: 'Report an Issue', icon: PlusCircle },
  { to: '/requests', label: 'Request Management', icon: ClipboardList },
  { to: '/tracking', label: 'Status Tracking', icon: GitCommitHorizontal },
  { to: '/staff', label: 'Staff Dashboard', icon: Wrench, staffOnly: true },
  { to: '/statistics', label: 'Dashboard Statistics', icon: BarChart3 },
];

export function AppShell({ authOpen, onOpenAuth, onCloseAuth, children }) {
  const { currentUser, requests, logout } = useFixIt();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isStaff = currentUser?.role === 'staff';
  const activeCount = requests.filter(
    (r) => r.status !== 'Resolved' && r.status !== 'Rejected'
  ).length;
  const visibleNavItems = NAV_ITEMS.filter((item) => !item.staffOnly || isStaff);
  const activeMeta =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) || NAV_ITEMS[1];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">
              <Wrench size={15} />
            </div>
            <span>FixIt</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="nav-section-label">Workspace</div>
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.to === '/requests' && activeCount > 0 && (
                  <span className="nav-badge">{activeCount}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {currentUser ? (
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)', padding: '4px 8px' }}>
              <div style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>{currentUser.name}</div>
              <div style={{ color: 'var(--ink-muted)' }}>
                {currentUser.department || (isStaff ? 'Maintenance Staff' : 'Campus User')}
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: '100%' }}
              onClick={onOpenAuth}
            >
              Sign in / Register
            </button>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <h1 className="topbar-title">{activeMeta.label}</h1>
          </div>

          <div className="topbar-right">
            {currentUser ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '5px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {isStaff ? (
                    <ShieldCheck size={15} style={{ color: 'var(--accent)' }} />
                  ) : (
                    <UserCircle2 size={15} style={{ color: 'var(--ink-secondary)' }} />
                  )}
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{currentUser.name}</span>
                  <span
                    className="badge"
                    style={{
                      background: isStaff ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      color: isStaff ? 'var(--accent)' : 'var(--ink-secondary)',
                      padding: '1px 7px',
                    }}
                  >
                    {isStaff ? 'Staff' : 'User'}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={onOpenAuth}
                >
                  Account
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={logout}
                  aria-label="Sign out"
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onOpenAuth}
              >
                Sign in / Register
              </button>
            )}
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <AuthModal isOpen={authOpen} onClose={onCloseAuth} />
    </div>
  );
}
