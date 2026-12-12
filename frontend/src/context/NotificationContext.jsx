import {
  createContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  useContext
} from 'react';
import { AuthContext } from './AuthContext';
import { notificationService } from '../services/notificationService';
import { getToken } from '../services/apiClient';

export const NotificationContext = createContext(null);

const POLL_INTERVAL_MS = 60000;

/**
 * Provides both transient UI toast alerts AND persistent server-backed
 * Smart Library Notifications (reminders, overdue alerts, reservations, new books).
 */
export function NotificationProvider({ children }) {
  const auth = useContext(AuthContext);
  const isAuthenticated = Boolean(auth?.isAuthenticated);

  // Toast alert state
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  // Server smart notification state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 3500) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const id = Date.now();
    setToast({ id, message, type });
    if (duration > 0) {
      timerRef.current = setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, duration);
    }
  }, []);

  const notifySuccess = useCallback((msg, duration) => showToast(msg, 'success', duration), [showToast]);
  const notifyError = useCallback((msg, duration) => showToast(msg, 'error', duration), [showToast]);
  const notifyInfo = useCallback((msg, duration) => showToast(msg, 'info', duration), [showToast]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const fetchNotifications = useCallback(async ({ silent = false } = {}) => {
    if (!getToken()) {
      setNotifications([]);
      setUnreadCount(0);
      setNotificationsError(null);
      return null;
    }
    if (!silent) setNotificationsLoading(true);
    setNotificationsError(null);
    try {
      const res = await notificationService.getNotifications();
      const list = Array.isArray(res?.data) ? res.data : [];
      setNotifications(list);
      setUnreadCount(typeof res?.unreadCount === 'number' ? res.unreadCount : list.filter((n) => !n.isRead).length);
      return res;
    } catch (err) {
      setNotificationsError(err.message || 'Unable to load notifications.');
      return null;
    } finally {
      if (!silent) setNotificationsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !getToken()) {
      setNotifications([]);
      setUnreadCount(0);
      setNotificationsError(null);
      return undefined;
    }

    fetchNotifications();

    const intervalId = setInterval(() => {
      fetchNotifications({ silent: true });
    }, POLL_INTERVAL_MS);

    const handleFocus = () => {
      fetchNotifications({ silent: true });
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, fetchNotifications]);

  const markAsRead = useCallback(async (notificationId) => {
    const res = await notificationService.markAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((item) => (item.id === notificationId ? { ...item, isRead: true } : item))
    );
    if (typeof res?.unreadCount === 'number') {
      setUnreadCount(res.unreadCount);
    }
    return res;
  }, []);

  const markAllAsRead = useCallback(async () => {
    const res = await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
    return res;
  }, []);

  const deleteNotification = useCallback(async (notificationId) => {
    const res = await notificationService.deleteNotification(notificationId);
    setNotifications((prev) => prev.filter((item) => item.id !== notificationId));
    if (typeof res?.unreadCount === 'number') {
      setUnreadCount(res.unreadCount);
    }
    return res;
  }, []);

  const clearAllNotifications = useCallback(async () => {
    const res = await notificationService.clearAll();
    setNotifications([]);
    setUnreadCount(0);
    return res;
  }, []);

  const value = useMemo(
    () => ({
      toast,
      notification: toast,
      showToast,
      dismissToast,
      notifySuccess,
      notifyError,
      notifyInfo,
      notifications,
      unreadCount,
      notificationsLoading,
      notificationsError,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAllNotifications
    }),
    [
      toast,
      showToast,
      dismissToast,
      notifySuccess,
      notifyError,
      notifyInfo,
      notifications,
      unreadCount,
      notificationsLoading,
      notificationsError,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAllNotifications
    ]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used inside a NotificationProvider');
  }
  return ctx;
}
