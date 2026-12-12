const { processScheduledNotifications } = require('./notificationService');

const DEFAULT_INTERVAL_MS = 60 * 1000;
let intervalHandle = null;

function runNotificationCheck(referenceDate = new Date()) {
  try {
    processScheduledNotifications(referenceDate);
  } catch (err) {
    console.error('[NotificationScheduler] Failed during scheduled notification check:', err);
  }
}

function startNotificationScheduler(intervalMs = DEFAULT_INTERVAL_MS) {
  if (intervalHandle) {
    clearInterval(intervalHandle);
  }

  // Initial startup evaluation
  runNotificationCheck();

  intervalHandle = setInterval(() => {
    runNotificationCheck();
  }, intervalMs);

  if (typeof intervalHandle.unref === 'function') {
    intervalHandle.unref();
  }

  return intervalHandle;
}

function stopNotificationScheduler() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
}

module.exports = {
  runNotificationCheck,
  startNotificationScheduler,
  stopNotificationScheduler
};
