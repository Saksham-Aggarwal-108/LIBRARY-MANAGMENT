const notificationService = require('../services/notificationService');
const { runNotificationCheck } = require('../services/notificationScheduler');

function getNotifications(req, res) {
  try {
    runNotificationCheck();
    const filter = req.query.filter ? String(req.query.filter).trim() : null;
    const notifications = notificationService.getUserNotifications(req.user.userId, filter);
    const unreadCount = notificationService.getUnreadCount(req.user.userId);

    return res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications
    });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve notifications.' });
  }
}

function getUnreadNotificationCount(req, res) {
  try {
    runNotificationCheck();
    const unreadCount = notificationService.getUnreadCount(req.user.userId);
    return res.json({ success: true, unreadCount });
  } catch (err) {
    console.error('Fetch unread count error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve unread count.' });
  }
}

function markNotificationRead(req, res) {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ success: false, message: 'Notification ID is required.' });
    }

    const result = notificationService.markAsRead(id, req.user.userId);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    return res.json({
      success: true,
      message: 'Notification marked as read.',
      notification: result.notification,
      unreadCount: result.unreadCount
    });
  } catch (err) {
    console.error('Mark notification read error:', err);
    return res.status(500).json({ success: false, message: 'Failed to mark notification as read.' });
  }
}

function markAllNotificationsRead(req, res) {
  try {
    const result = notificationService.markAllAsRead(req.user.userId);
    return res.json({
      success: true,
      message: 'All notifications marked as read.',
      updatedCount: result.updatedCount,
      unreadCount: result.unreadCount
    });
  } catch (err) {
    console.error('Mark all notifications read error:', err);
    return res.status(500).json({ success: false, message: 'Failed to mark notifications as read.' });
  }
}

function removeNotification(req, res) {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ success: false, message: 'Notification ID is required.' });
    }

    const result = notificationService.deleteNotification(id, req.user.userId);
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    return res.json({
      success: true,
      message: 'Notification deleted.',
      unreadCount: result.unreadCount
    });
  } catch (err) {
    console.error('Delete notification error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete notification.' });
  }
}

function clearAllNotifications(req, res) {
  try {
    const result = notificationService.clearUserNotifications(req.user.userId);
    return res.json({
      success: true,
      message: 'All notifications cleared.',
      removedCount: result.removedCount,
      unreadCount: result.unreadCount
    });
  } catch (err) {
    console.error('Clear notifications error:', err);
    return res.status(500).json({ success: false, message: 'Failed to clear notifications.' });
  }
}

module.exports = {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
  clearAllNotifications
};
