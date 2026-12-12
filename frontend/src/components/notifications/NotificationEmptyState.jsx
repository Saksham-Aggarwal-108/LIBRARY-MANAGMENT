import { memo } from 'react';

const EMPTY_MESSAGES = {
  all: 'No library notifications right now. Return reminders, reservation updates, and new book alerts will appear here.',
  unread: 'All caught up! You have zero unread notifications.',
  RETURN_REMINDER: 'No upcoming book return reminders at the moment.',
  OVERDUE_ALERT: 'Great job! You have no overdue book alerts.',
  RESERVATION_AVAILABLE: 'No reservation availability updates right now.',
  NEW_BOOK: 'No new book catalog announcements at the moment.'
};

export const NotificationEmptyState = memo(function NotificationEmptyState({ filter = 'all' }) {
  return (
    <div className="notification-empty-state" id="notification-empty-state">
      <div className="notification-empty-icon" aria-hidden="true">
        🔔
      </div>
      <p>{EMPTY_MESSAGES[filter] || EMPTY_MESSAGES.all}</p>
    </div>
  );
});
