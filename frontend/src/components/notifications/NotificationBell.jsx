import { useState, useEffect, useRef, useContext } from 'react';
import { NotificationContext } from '../../context/NotificationContext';
import { AuthContext } from '../../context/AuthContext';
import { NotificationBadge } from './NotificationBadge';
import { NotificationPanel } from './NotificationPanel';

function BellIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export function NotificationBell({ onNavigateMobileClose = null }) {
  const auth = useContext(AuthContext);
  const notifCtx = useContext(NotificationContext);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const isAuthenticated = Boolean(auth?.isAuthenticated);
  const notifications = notifCtx?.notifications || [];
  const unreadCount = notifCtx?.unreadCount || 0;

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  if (!isAuthenticated || !notifCtx) return null;

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && notifCtx.fetchNotifications) {
        notifCtx.fetchNotifications({ silent: notifications.length > 0 });
      }
      return next;
    });
  };

  const handleClose = () => {
    setOpen(false);
    onNavigateMobileClose?.();
  };

  return (
    <div className="notification-bell-wrap" ref={wrapRef}>
      <button
        type="button"
        id="notification-bell-btn"
        className={`notification-bell-btn ${open ? 'is-open' : ''}`}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={handleToggle}
      >
        <BellIcon />
        <NotificationBadge count={unreadCount} />
      </button>

      {open && (
        <div className="notification-dropdown-anchor">
          <NotificationPanel
            notifications={notifications}
            unreadCount={unreadCount}
            loading={notifCtx.notificationsLoading}
            error={notifCtx.notificationsError}
            isDropdown
            onClose={handleClose}
            onMarkRead={notifCtx.markAsRead}
            onMarkAllRead={notifCtx.markAllAsRead}
            onDelete={notifCtx.deleteNotification}
            onClearAll={notifCtx.clearAllNotifications}
            onRetry={() => notifCtx.fetchNotifications?.()}
          />
        </div>
      )}
    </div>
  );
}
