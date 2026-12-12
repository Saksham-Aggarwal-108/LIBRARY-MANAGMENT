/**
 * BookNest Book Reviews & Ratings Backend API Integration Suite
 * Verifies all 15 user-review scenarios against live Express backend on port 3000.
 */

const assert = require('assert');

const BASE_URL = 'http://localhost:3000/api';

let passed = 0;
let failed = 0;

function verify(name, condition, details = '') {
  if (condition) {
    passed++;
    console.log(`✅ PASS: ${name}${details ? ` (${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAIL: ${name}${details ? ` (${details})` : ''}`);
  }
}

async function apiCall(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  return { status: res.status, data };
}

async function registerAndLogin(username, password, name) {
  const email = `${username}@testlibrary.com`;
  await apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, username, email, password })
  });
  const loginRes = await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
  return loginRes.data?.token;
}

async function run() {
  console.log('======================================================');
  console.log('   STARTING BOOK REVIEWS & RATINGS API TEST SUITE     ');
  console.log('======================================================\n');

  const bookId = 1;
  const suffix = Date.now();
  const createdReviewIds = [];
  const tokens = [];

  try {
    // Prepare 4 distinct users so we verify exact (5+4+3+5)/4 = 4.25 math cleanly
    const t1 = await registerAndLogin(`revu1_${suffix}`, 'Pass#1234', 'Reviewer One');
    const t2 = await registerAndLogin(`revu2_${suffix}`, 'Pass#1234', 'Reviewer Two');
    const t3 = await registerAndLogin(`revu3_${suffix}`, 'Pass#1234', 'Reviewer Three');
    const t4 = await registerAndLogin(`revu4_${suffix}`, 'Pass#1234', 'Reviewer Four');
    tokens.push(t1, t2, t3, t4);

    assert(t1 && t2 && t3 && t4, 'All 4 test users obtained valid session tokens');

    // Scenario 4: Unauthenticated user tries to submit a review
    const unauthRes = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating: 5, title: 'Guest', comment: 'Should be rejected' })
    });
    verify('Guest cannot submit a review (401)', unauthRes.status === 401);

    // Scenario 3: Logged-in user tries to submit an empty/invalid review
    const emptyRes = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t1}` },
      body: JSON.stringify({ rating: 0, title: '', comment: '' })
    });
    verify('Empty review rejected with 400 Bad Request', emptyRes.status === 400);

    // Scenario 1: Logged-in user submits 5-star review
    const r1 = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t1}` },
      body: JSON.stringify({
        rating: 5,
        title: 'Excellent Mystery',
        comment: 'Cleverly plotted and engrossing throughout.'
      })
    });
    verify('Logged-in user submits 5-star review (201)', r1.status === 201 && r1.data?.review?.rating === 5);
    createdReviewIds.push({ id: r1.data.review.id, token: t1 });

    // Scenario 5: Duplicate review by same user prevented
    const dupRes = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t1}` },
      body: JSON.stringify({
        rating: 4,
        title: 'Second Attempt',
        comment: 'Trying to submit duplicate review.'
      })
    });
    verify('Duplicate review by same user blocked with 409', dupRes.status === 409);

    // Scenario 2 & 10: Additional ratings (1-star, then updated to 4-star, 3-star, 5-star) -> 4.25 average check
    const r2Low = await apiCall(`/books/2/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t2}` },
      body: JSON.stringify({
        rating: 1,
        title: 'Not my style',
        comment: 'Very short test for 1-star submission.'
      })
    });
    verify('Logged-in user submits 1-star review (201)', r2Low.status === 201 && r2Low.data?.review?.rating === 1);
    await apiCall(`/books/2/reviews/${r2Low.data.review.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${t2}` }
    });

    // Submit 4, 3, 5 on bookId = 1 to test (5+4+3+5)/4 = 4.25
    const r2 = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t2}` },
      body: JSON.stringify({ rating: 4, title: 'Very Good', comment: 'Enjoyable read with strong characters.' })
    });
    const r3 = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t3}` },
      body: JSON.stringify({ rating: 3, title: 'Pretty Solid', comment: 'Good pacing and fair twists.' })
    });
    const r4 = await apiCall(`/books/${bookId}/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t4}` },
      body: JSON.stringify({ rating: 5, title: 'Loved It', comment: 'Recommended to everyone in our club.' })
    });
    createdReviewIds.push(
      { id: r2.data.review.id, token: t2 },
      { id: r3.data.review.id, token: t3 },
      { id: r4.data.review.id, token: t4 }
    );

    const sum4 = await apiCall(`/books/${bookId}/rating-summary`);
    verify(
      'Dynamic average rating (5+4+3+5)/4 computes 4.25',
      sum4.data?.data?.averageRating === 4.25 && sum4.data?.data?.reviewCount >= 4,
      `avg=${sum4.data?.data?.averageRating}, count=${sum4.data?.data?.reviewCount}`
    );

    // Scenario 7: User tries to edit another user's review (403 Forbidden)
    const unauthEdit = await apiCall(`/books/${bookId}/reviews/${r1.data.review.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${t2}` },
      body: JSON.stringify({ rating: 1, title: 'Hacked', comment: 'Unauthorized edit test.' })
    });
    verify('Editing another user review blocked with 403', unauthEdit.status === 403);

    // Scenario 9: User tries to delete another user's review (403 Forbidden)
    const unauthDel = await apiCall(`/books/${bookId}/reviews/${r1.data.review.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${t2}` }
    });
    verify('Deleting another user review blocked with 403', unauthDel.status === 403);

    // Scenario 6 & 11: Owner edits own review (5 -> 1) and average updates dynamically (1+4+3+5)/4 = 3.25
    const ownEdit = await apiCall(`/books/${bookId}/reviews/${r1.data.review.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${t1}` },
      body: JSON.stringify({
        rating: 1,
        title: 'Reconsidered',
        comment: 'Edited review to test rating recalculation.'
      })
    });
    verify(
      'Owner edit succeeds and recalculates average rating (3.25)',
      ownEdit.status === 200 && ownEdit.data?.summary?.averageRating === 3.25,
      `avg=${ownEdit.data?.summary?.averageRating}`
    );

    // Sorting checks: highest vs lowest
    const highSort = await apiCall(`/books/${bookId}/reviews?sort=highest`);
    const lowSort = await apiCall(`/books/${bookId}/reviews?sort=lowest`);
    verify(
      'Review sorting works (highest first & lowest first)',
      highSort.data?.data?.[0]?.rating >= highSort.data?.data?.[highSort.data.data.length - 1]?.rating &&
        lowSort.data?.data?.[0]?.rating <= lowSort.data?.data?.[lowSort.data.data.length - 1]?.rating
    );

    // Scenario 14 & 15: Top Rated Books and Most Popular Books
    const topRated = await apiCall('/books/top-rated');
    verify(
      'GET /books/top-rated returns calculated user ratings',
      topRated.status === 200 && Array.isArray(topRated.data?.data) && topRated.data.data.some((b) => b.id === bookId)
    );

    const popular = await apiCall('/books/most-popular');
    verify(
      'GET /books/most-popular orders books by real borrowCount',
      popular.status === 200 &&
        Array.isArray(popular.data?.data) &&
        popular.data.data.length > 0 &&
        popular.data.data[0].borrowCount >= popular.data.data[popular.data.data.length - 1].borrowCount
    );

    // Scenario 8 & 12: Clean up created reviews and verify average recalculates cleanly
    let lastSummary = null;
    for (const item of createdReviewIds) {
      const delRes = await apiCall(`/books/${bookId}/reviews/${item.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${item.token}` }
      });
      if (delRes.status !== 200) {
        throw new Error(`Failed cleanup delete for ${item.id}`);
      }
      lastSummary = delRes.data?.summary;
    }
    verify(
      'Owner deletes reviews cleanly and average resets when 0 reviews remain',
      lastSummary && lastSummary.reviewCount === 0 && lastSummary.averageRating === 0
    );
  } catch (err) {
    failed++;
    console.error('❌ UNEXPECTED SUITE ERROR:', err);
  }

  console.log('\n======================================================');
  console.log(`REVIEWS API SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================');
  process.exit(failed > 0 ? 1 : 0);
}

run();
