import { memo } from 'react';

export const NotificationBadge = memo(function NotificationBadge({ count = 0 }) {
  const num = Number(count) || 0;
  if (num <= 0) return null;

  return (
    <span className="notification-badge" id="notification-unread-badge" aria-label={`${num} unread notifications`}>
      {num > 99 ? '99+' : num}
    </span>
  );
});
