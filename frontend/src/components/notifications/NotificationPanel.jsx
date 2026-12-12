import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { NotificationItem } from './NotificationItem';
import { NotificationEmptyState } from './NotificationEmptyState';

export const NOTIFICATION_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'RETURN_REMINDER', label: 'Return Reminders' },
  { id: 'OVERDUE_ALERT', label: 'Overdue Alerts' },
  { id: 'RESERVATION_AVAILABLE', label: 'Reservations' },
  { id: 'NEW_BOOK', label: 'New Books' }
];

export function NotificationPanel({
  notifications = [],
  unreadCount = 0,
  loading = false,
  error = null,
  isDropdown = false,
  onClose = null,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onClearAll,
  onRetry = null
}) {
  const [activeFilter, setActiveFilter] = useState('all');
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (activeFilter === 'unread') {
      return notifications.filter((n) => !n.isRead);
    }
    if (activeFilter !== 'all') {
      return notifications.filter((n) => n.type === activeFilter);
    }
    return notifications;
  }, [notifications, activeFilter]);

  const handleItemNavigate = async (notification, targetPath) => {
    if (!notification.isRead && onMarkRead) {
      onMarkRead(notification.id).catch(() => {});
    }
    onClose?.();
    navigate(targetPath);
  };

  return (
    <div
      className={`notification-panel ${isDropdown ? 'notification-panel--dropdown' : 'notification-panel--page'}`}
      role={isDropdown ? 'dialog' : 'region'}
      aria-label="Notifications"
    >
      <div className="notification-panel-header">
        <div>
          <h3>Notifications</h3>
          <span className="notification-header-sub">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All read'}
          </span>
        </div>
        <div className="notification-header-actions">
          {unreadCount > 0 && (
            <button
              type="button"
              id="mark-all-notifications-read-btn"
              className="notification-text-btn"
              onClick={onMarkAllRead}
            >
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              id="clear-all-notifications-btn"
              className="notification-text-btn is-danger"
              onClick={onClearAll}
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="notification-filter-chips" role="tablist" aria-label="Filter notifications">
        {NOTIFICATION_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={activeFilter === f.id}
            className={`notification-filter-chip ${activeFilter === f.id ? 'active' : ''}`}
            onClick={() => setActiveFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="notification-list-scroll">
        {loading ? (
          <div className="notification-loading-state" role="status">
            <div className="bn-spinner" aria-hidden="true" />
            <p>Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="notification-error-state" role="alert">
            <p>{error}</p>
            {onRetry && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
                Retry
              </button>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <NotificationEmptyState filter={activeFilter} />
        ) : (
          <div className="notification-items-list">
            {filtered.map((item) => (
              <NotificationItem
                key={item.id}
                notification={item}
                onNavigate={handleItemNavigate}
                onMarkRead={onMarkRead}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>

      {isDropdown && (
        <div className="notification-panel-footer">
          <Link to="/notifications" className="notification-view-all-link" onClick={onClose}>
            View All Notifications &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
