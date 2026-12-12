import { memo } from 'react';
import { DEFAULT_BOOK_IMAGE } from '../../data/bookImages';
import { resolveAssetUrl } from '../../assets/assetConfig';

const CATEGORY_META = {
  RETURN_REMINDER: { icon: '⏰', label: 'Return Reminder', badgeClass: 'is-reminder' },
  OVERDUE_ALERT: { icon: '⚠️', label: 'Overdue Alert', badgeClass: 'is-overdue' },
  RESERVATION_AVAILABLE: { icon: '📚', label: 'Reservation Ready', badgeClass: 'is-reservation' },
  NEW_BOOK: { icon: '✨', label: 'New Book', badgeClass: 'is-new-book' },
  SYSTEM: { icon: '🔔', label: 'Library Update', badgeClass: 'is-system' }
};

function formatTimestamp(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return '';
  }
}

export const NotificationItem = memo(function NotificationItem({
  notification,
  onNavigate,
  onMarkRead,
  onDelete
}) {
  const meta = CATEGORY_META[notification.type] || CATEGORY_META.SYSTEM;
  const targetPath =
    notification.actionUrl ||
    (notification.bookId ? `/books/${notification.bookId}` : '/dashboard/issued');

  const handleCardClick = () => {
    onNavigate?.(notification, targetPath);
  };

  return (
    <article
      className={`notification-item ${notification.isRead ? 'is-read' : 'is-unread'} ${
        notification.resolved ? 'is-resolved' : ''
      }`}
      data-notification-id={notification.id}
      data-notification-type={notification.type}
    >
      <button
        type="button"
        className="notification-item-main"
        onClick={handleCardClick}
      >
        <div className={`notification-icon-badge ${meta.badgeClass}`} aria-hidden="true">
          {notification.coverImage ? (
            <img
              src={resolveAssetUrl(notification.coverImage)}
              alt={notification.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_BOOK_IMAGE;
              }}
            />
          ) : (
            <span>{meta.icon}</span>
          )}
        </div>

        <div className="notification-item-body">
          <div className="notification-item-top">
            <span className={`notification-type-tag ${meta.badgeClass}`}>{meta.label}</span>
            <time className="notification-time">{formatTimestamp(notification.createdAt)}</time>
          </div>
          <h4 className="notification-item-title">
            {notification.title}
            {!notification.isRead && <span className="notification-unread-dot" aria-label="Unread" />}
          </h4>
          <p className="notification-item-message">{notification.message}</p>
        </div>
      </button>

      <div className="notification-item-actions">
        {!notification.isRead && (
          <button
            type="button"
            className="notification-action-btn"
            aria-label={`Mark "${notification.title}" as read`}
            title="Mark as read"
            onClick={(e) => {
              e.stopPropagation();
              onMarkRead?.(notification.id);
            }}
          >
            ✓
          </button>
        )}
        <button
          type="button"
          className="notification-action-btn is-delete"
          aria-label={`Delete "${notification.title}"`}
          title="Delete notification"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(notification.id);
          }}
        >
          &times;
        </button>
      </div>
    </article>
  );
});
