import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const MENU_ITEMS = [
  { to: '/dashboard/overview', icon: '📊', label: 'Overview', panel: 'dashboard-overview' },
  { to: '/dashboard/issued', icon: '📖', label: 'Issued Books', panel: 'dashboard-issued' },
  { to: '/dashboard/reserved', icon: '🔖', label: 'Reserved Books', panel: 'dashboard-reserved' },
  { to: '/dashboard/history', icon: '📜', label: 'Borrowing History', panel: 'dashboard-history' },
  { to: '/dashboard/profile', icon: '👤', label: 'Profile Information', panel: 'dashboard-profile' },
  { to: '/dashboard/password', icon: '🔑', label: 'Change Password', panel: 'dashboard-password' },
  { to: '/notifications', icon: '🔔', label: 'Notifications', panel: 'notifications' }
];

export function DashboardSidebar({ user }) {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const displayName = user?.name || user?.username || 'Member';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2) || 'BN';

  const handleLogout = async (e) => {
    e.preventDefault();
    navigate('/', { replace: true });
    await logout();
    showToast('You have been logged out securely.', 'success');
  };

  return (
    <aside className="dashboard-sidebar scroll-reveal-left revealed">
      <div className="dashboard-profile-widget">
        <div className="dashboard-avatar" id="widget-avatar">
          {initials}
        </div>
        <h3 id="widget-name">{displayName}</h3>
        <p id="widget-username" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          @{user?.username || 'student'}
        </p>
      </div>

      <ul className="dashboard-menu" role="tablist">
        {MENU_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              data-panel={item.panel}
              className={({ isActive }) => `dashboard-tab-btn ${isActive ? 'active' : ''}`}
            >
              <span>{item.icon}</span> {item.label}
            </NavLink>
          </li>
        ))}
        <li
          style={{
            marginTop: 'var(--spacing-md)',
            borderTop: '1px solid var(--border-color)',
            paddingTop: 'var(--spacing-sm)'
          }}
        >
          <a
            href="#logout"
            className="dashboard-tab-btn-logout"
            id="dashboard-sidebar-logout"
            onClick={handleLogout}
          >
            <span>🚪</span> Log Out
          </a>
        </li>
      </ul>
    </aside>
  );
}
