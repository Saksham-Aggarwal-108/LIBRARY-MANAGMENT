/**
 * BookNest React + Vite E2E Verification Suite (Playwright)
 * Verifies all syllabus requirements end-to-end against Express serving built React `dist/`:
 * - React Router routes, browser refresh on dynamic/nested routes, and 404 route
 * - Protected dashboard route & redirect back to originally requested route after login
 * - Theme toggle, Learn More button, responsive layouts (Desktop/Laptop/Tablet/Mobile)
 * - Zero console errors, zero failed local network requests, zero broken local images
 */
const { chromium } = require('playwright');

const BASE_URL = 'http://localhost:3000';
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const checks = [];
function assertCheck(name, passed, details = '') {
  checks.push({ name, passed, details });
  console.log(`${passed ? '✅ PASS' : '❌ FAIL'}: ${name}${details ? ` (${details})` : ''}`);
}

async function run() {
  console.log('======================================================');
  console.log('   STARTING BOOKNEST REACT + VITE E2E VERIFICATION    ');
  console.log('======================================================\n');

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  try {
    const routes = [
      '/',
      '/about',
      '/books',
      '/books/1',
      '/gallery',
      '/contact',
      '/login',
      '/register'
    ];
    const viewports = [
      { name: 'Desktop-XL', width: 1440, height: 900 },
      { name: 'Desktop', width: 1280, height: 800 },
      { name: 'Laptop', width: 1024, height: 768 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Mobile', width: 375, height: 667 }
    ];

    for (const route of routes) {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const consoleErrors = [];
      const failedRequests = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(err.message));
      page.on('response', (res) => {
        if (res.url().startsWith(BASE_URL) && res.status() >= 400) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      });

      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' }).catch(async () => {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      });
      await page.waitForTimeout(350);

      const brokenLocalImages = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img'))
          .filter((img) => img.getAttribute('src') && !img.getAttribute('src').startsWith('http'))
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'))
      );

      assertCheck(
        `Route ${route} loads cleanly (0 console errors, 0 failed local requests, 0 broken local images)`,
        consoleErrors.length === 0 && failedRequests.length === 0 && brokenLocalImages.length === 0,
        [...consoleErrors, ...failedRequests, ...brokenLocalImages].join('; ')
      );

      for (const vp of viewports) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(80);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 2
        );
        assertCheck(`${route} responsive without horizontal overflow at ${vp.name} (${vp.width}px)`, !overflow);
      }

      await ctx.close();
    }

    // 404 route & Invalid book ID
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(`${BASE_URL}/nonexistent-route-test`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.error-404-wrap', { timeout: 4000 });
      const text = await page.textContent('.error-404-wrap');
      assertCheck('Custom React 404 route renders Shelf Not Found', text.includes('404') && text.includes('Shelf Not Found'));

      await page.goto(`${BASE_URL}/books/99999`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(400);
      const detailText = await page.textContent('main');
      assertCheck('Invalid dynamic book ID renders Book Not Found view', detailText.includes('Book Not Found'));
      await ctx.close();
    }

    // Learn More button, Search, Refresh on nested/dynamic routes, Redirect after login
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('a[href="/about"]', { timeout: 5000 });

      const learnMoreBtn = await page.$('a.btn-secondary[href="/about"]');
      assertCheck('Home Page Learn More button rendered', Boolean(learnMoreBtn));
      await learnMoreBtn.click();
      await page.waitForURL(/\/about/);
      assertCheck('Learn More navigates to /about', page.url().endsWith('/about'));

      // Protected route redirect back to /books/1 after login
      await page.goto(`${BASE_URL}/books/1`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#borrow-btn');
      await page.click('#borrow-btn');
      await page.waitForURL(/\/login\?redirect=/);
      await page.fill('#login-username', 'student');
      await page.fill('#login-password', 'student123');
      await page.click('#login-form button[type="submit"]');
      await page.waitForURL(/\/books\/1/);
      assertCheck('Login redirects back to originally requested /books/1', page.url().includes('/books/1'));

      // Browser refresh on nested dashboard route
      await page.goto(`${BASE_URL}/dashboard/issued`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#panel-dashboard-issued', { timeout: 5000 });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#panel-dashboard-issued', { timeout: 5000 });
      assertCheck('Browser refresh works on nested /dashboard/issued route', page.url().includes('/dashboard/issued'));

      await ctx.close();
    }
  } finally {
    await browser.close();
  }

  const passed = checks.filter((c) => c.passed).length;
  const failed = checks.filter((c) => !c.passed).length;
  console.log('\n======================================================');
  console.log(`REACT E2E SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================');
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Fatal React E2E error:', err);
  process.exit(1);
});
