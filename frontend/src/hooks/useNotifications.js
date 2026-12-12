import { useContext } from 'react';
import { NotificationContext } from '../context/NotificationContext';

/**
 * Custom React Hook consuming shared smart-notification and toast state from NotificationContext.
 */
export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside a NotificationProvider');
  }
  return ctx;
}
