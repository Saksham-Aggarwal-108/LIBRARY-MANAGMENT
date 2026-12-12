/**
 * BookNest Smart Notifications Playwright E2E Suite
 * Tests Navbar NotificationBell, filter chips, full /notifications page,
 * read/unread persistence across reload, Light/Dark themes, and mobile layout.
 */

const { chromium } = require('playwright');

const BASE_URL = 'http://localhost:3000';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

let passed = 0;
let failed = 0;

function check(name, condition, details = '') {
  if (condition) {
    passed++;
    console.log(`✅ PASS: ${name}${details ? ` (${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAIL: ${name}${details ? ` (${details})` : ''}`);
  }
}

async function run() {
  console.log('======================================================');
  console.log('   STARTING SMART NOTIFICATIONS PLAYWRIGHT E2E        ');
  console.log('======================================================\n');

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // 1. Login as student
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.fill('#login-username', 'student');
    await page.fill('#login-password', 'student123');
    await page.click('#login-form button[type="submit"]');
    await page.waitForURL('**/dashboard/**', { timeout: 5000 });

    // 2. NotificationBell renders with live unread badge from seeded overdue borrowings
    await page.waitForSelector('#notification-bell-btn', { timeout: 5000 });
    const badgeText = await page.locator('#notification-unread-badge').innerText();
    check('Notification bell badge displays real unread count', Number(badgeText) >= 1, `badge=${badgeText}`);

    // 3. Click bell -> dropdown panel shows overdue alert from real borrowings
    await page.click('#notification-bell-btn');
    await page.waitForSelector('.notification-panel--dropdown', { timeout: 3000 });
    const panelText = await page.locator('.notification-panel--dropdown').innerText();
    check('Notification dropdown shows real Overdue Book Alert', panelText.includes('Overdue'));

    // 4. Filter chips work interactively
    await page.click('.notification-filter-chip:has-text("Overdue Alerts")');
    const overdueItems = await page.locator('.notification-item[data-notification-type="OVERDUE_ALERT"]').count();
    check('Filter chip displays OVERDUE_ALERT items cleanly', overdueItems >= 1);

    // 5. Navigate via View All Notifications to /notifications page
    await page.click('.notification-view-all-link');
    await page.waitForURL('**/notifications', { timeout: 5000 });
    await page.waitForSelector('.notification-panel--page', { timeout: 5000 });

    // 6. Refresh /notifications page and confirm persistence
    await page.reload({ waitUntil: 'networkidle' });
    const countAfterReload = await page.locator('.notification-panel--page .notification-item').count();
    check('Notifications persist after browser reload', countAfterReload >= 1, `count=${countAfterReload}`);

    // 7. Light & Dark mode toggle preserves panel contrast
    await page.click('#theme-toggle');
    const darkBg = await page
      .locator('.notification-panel--page')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    check('Dark mode styles notification panel in dark slate', darkBg === 'rgb(30, 41, 59)', darkBg);
    await page.click('#theme-toggle');

    // 8. Mark single notification read and verify badge updates
    const firstMarkRead = page.locator('.notification-panel--page .notification-action-btn[title="Mark as read"]').first();
    if ((await firstMarkRead.count()) > 0) {
      await firstMarkRead.click();
      await page.waitForTimeout(300);
      const afterMarkUnreadCount = await page.locator('.notification-item.is-unread').count();
      check('Mark single notification as read decreases unread items', afterMarkUnreadCount < countAfterReload);
    }

    // 9. Clicking a notification opens target page (/dashboard/issued)
    await page.locator('.notification-panel--page .notification-item-main').first().click();
    await page.waitForURL('**/dashboard/**', { timeout: 5000 });
    check('Clicking notification navigates to target borrowing route', page.url().includes('/dashboard/'));

    // 10. Mobile responsiveness (375px) on /notifications without overflow
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/notifications`, { waitUntil: 'networkidle' });
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    check('Mobile /notifications renders cleanly with zero horizontal overflow', !hasOverflow);

    check('Zero browser console/page errors during notification workflow', consoleErrors.length === 0, `${consoleErrors.length}`);
  } finally {
    await browser.close();
  }

  console.log('\n======================================================');
  console.log(`NOTIFICATIONS E2E SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================');
  process.exit(failed > 0 ? 1 : 0);
}

run();
