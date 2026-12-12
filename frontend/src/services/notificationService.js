import { request } from './apiClient';

/**
 * Promise-based Smart Notification API Service
 * Fetches and mutates persisted user notifications from Express backend.
 */
export const notificationService = {
  getNotifications(filter = null) {
    const qs = filter && filter !== 'all' ? `?filter=${encodeURIComponent(filter)}` : '';
    return request(`/notifications${qs}`, { method: 'GET' });
  },

  getUnreadCount() {
    return request('/notifications/unread-count', { method: 'GET' });
  },

  markAsRead(notificationId) {
    return request(`/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: 'PATCH'
    });
  },

  markAllAsRead() {
    return request('/notifications/read-all', { method: 'PATCH' });
  },

  deleteNotification(notificationId) {
    return request(`/notifications/${encodeURIComponent(notificationId)}`, {
      method: 'DELETE'
    });
  },

  clearAll() {
    return request('/notifications', { method: 'DELETE' });
  }
};
