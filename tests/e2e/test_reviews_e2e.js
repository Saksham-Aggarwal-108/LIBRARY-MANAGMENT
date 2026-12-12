/**
 * BookNest Reviews & Ratings Playwright E2E Verification Suite
 * Verifies real browser submission, persistence after reload, editing, deletion confirmation,
 * Top Rated & Most Popular sections, and Light/Dark mode readability.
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
  console.log('   STARTING REVIEWS & RATINGS PLAYWRIGHT E2E SUITE    ');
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

    // 1. Guest sees login prompt on Book Details review section
    await page.goto(`${BASE_URL}/books/1`, { waitUntil: 'networkidle' });
    check(
      'Unauthenticated user sees login prompt for reviews',
      (await page.locator('#review-login-prompt').count()) === 1
    );

    // 2. Log in as student and return to /books/1
    await page.locator('#review-login-prompt a').click();
    await page.waitForURL('**/login*', { timeout: 5000 });
    await page.fill('#login-username', 'student');
    await page.fill('#login-password', 'student123');
    await page.click('#login-form button[type="submit"]');
    await page.waitForURL('**/books/1', { timeout: 5000 });
    await page.waitForSelector('#book-review-form', { timeout: 5000 });

    // 3. Empty submission triggers client validation errors
    await page.click('#submit-review-btn');
    check(
      'Empty review shows inline validation alerts',
      (await page.locator('#book-review-form .error-msg.visible').count()) === 3
    );

    // 4. Submit 5-star review
    await page.click('#review-form-star-5');
    await page.fill('#review-title-input', 'Unputdownable Mystery');
    await page.fill('#review-comment-input', 'The pacing and suspense made this hard to stop reading.');
    await page.click('#submit-review-btn');
    await page.waitForSelector('.review-card', { timeout: 5000 });

    const scoreAfterSubmit = await page.locator('#summary-average-score').innerText();
    const duplicateGuardVisible = (await page.locator('#review-already-reviewed').count()) === 1;
    check('Submitted 5-star review updates summary without reload', scoreAfterSubmit.includes('5'), scoreAfterSubmit);
    check('Duplicate submission form hidden after review', duplicateGuardVisible);

    // 5. Refresh page and verify review persists from Express backend
    await page.reload({ waitUntil: 'networkidle' });
    const persistedTitle = await page.locator('.review-card-title').first().innerText();
    check('Review remains visible after full page refresh', persistedTitle === 'Unputdownable Mystery');

    // 6. Edit review to 3 stars and verify recalculated average
    await page.click('#review-already-reviewed button:has-text("Edit Your Review")');
    await page.click('#review-form-star-3');
    await page.fill('#review-title-input', 'Good With Mixed Ending');
    await page.click('#submit-review-btn');
    await page.waitForTimeout(400);
    const updatedScore = await page.locator('#summary-average-score').innerText();
    check('Edited review recalculates average score to 3', updatedScore.includes('3'), updatedScore);

    // 7. Verify Homepage displays Top Rated Books and Most Popular Books with real metrics
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    const topRatedText = await page.locator('#top-rated-books-section').innerText();
    const popularText = await page.locator('#most-popular-books-section').innerText();
    check(
      'Top Rated Books section displays reviewed book',
      topRatedText.includes('Good Girls Guide To Murder')
    );
    check(
      'Most Popular Books section displays real borrow metrics',
      popularText.includes('borrow')
    );

    // 8. Verify Dark Mode readability on review card & form
    await page.goto(`${BASE_URL}/books/1`, { waitUntil: 'networkidle' });
    await page.click('#theme-toggle');
    const darkCardBg = await page
      .locator('.review-card')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    check('Dark mode renders dark slate review card', darkCardBg === 'rgb(30, 41, 59)', darkCardBg);
    await page.click('#theme-toggle');

    // 9. Delete review via Confirmation Dialog
    await page.locator('.review-card .btn-danger-outline').first().click();
    await page.waitForSelector('#confirm-btn-ok', { timeout: 3000 });
    await page.click('#confirm-btn-ok');
    await page.waitForSelector('#reviews-empty-state', { timeout: 5000 });
    const scoreAfterDelete = await page.locator('#summary-review-count').innerText();
    check('Deleted review recalculates count to 0 ratings', scoreAfterDelete.includes('0 ratings'));

    check('Zero browser console/page errors during review lifecycle', consoleErrors.length === 0, `${consoleErrors.length}`);
  } finally {
    await browser.close();
  }

  console.log('\n======================================================');
  console.log(`REVIEWS E2E SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================');
  process.exit(failed > 0 ? 1 : 0);
}

run();
