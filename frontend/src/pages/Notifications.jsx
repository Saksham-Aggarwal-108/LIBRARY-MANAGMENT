import { useEffect } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { NotificationPanel } from '../components/notifications/NotificationPanel';
import { useNotifications } from '../hooks/useNotifications';

export function Notifications() {
  const {
    notifications,
    unreadCount,
    notificationsLoading,
    notificationsError,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
  } = useNotifications();

  useEffect(() => {
    document.title = 'Notifications | BookNest Library Management System';
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Notifications' }]} />

      <main id="main-content" className="section">
        <div className="container" style={{ maxWidth: '880px' }}>
          <div className="section-title-wrap scroll-reveal revealed" style={{ textAlign: 'left', marginBottom: 'var(--spacing-lg)' }}>
            <h1 className="section-title" style={{ fontSize: '2rem' }}>
              Smart Library Notifications
            </h1>
            <p className="section-subtitle">
              Automatic reminders for due dates, overdue notices, reservation availability, and new arrivals.
            </p>
          </div>

          <NotificationPanel
            notifications={notifications}
            unreadCount={unreadCount}
            loading={notificationsLoading}
            error={notificationsError}
            isDropdown={false}
            onMarkRead={markAsRead}
            onMarkAllRead={markAllAsRead}
            onDelete={deleteNotification}
            onClearAll={clearAllNotifications}
            onRetry={() => fetchNotifications()}
          />
        </div>
      </main>
    </>
  );
}

export const NotificationsPage = Notifications;
export default Notifications;
