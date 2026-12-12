const { FILES } = require('../config/config');
const { readJson, writeJson } = require('../models/jsonStore');

function parsePositiveBookId(rawId) {
  if (rawId === undefined || rawId === null) return null;
  const trimmed = String(rawId).trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const id = parseInt(trimmed, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getBookByValidId(rawId) {
  const bookId = parsePositiveBookId(rawId);
  if (!bookId) return { bookId: null, book: null };
  const books = readJson(FILES.books, []);
  const book = books.find((b) => b.id === bookId) || null;
  return { bookId, book };
}

function calculateRatingSummary(bookId, allReviews = null) {
  const reviews = Array.isArray(allReviews) ? allReviews : readJson(FILES.reviews, []);
  const bookReviews = reviews.filter((r) => r.bookId === bookId);
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  let sum = 0;
  for (const r of bookReviews) {
    const score = Number(r.rating);
    if (score >= 1 && score <= 5) {
      sum += score;
      distribution[score] = (distribution[score] || 0) + 1;
    }
  }

  const reviewCount = bookReviews.length;
  const averageRating = reviewCount > 0 ? Number((sum / reviewCount).toFixed(2)) : 0;

  return {
    bookId,
    averageRating,
    reviewCount,
    distribution
  };
}

function formatPublicReview(review) {
  const displayName = review.userName || review.username || 'BookNest Member';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'BM';

  return {
    id: review.id,
    bookId: review.bookId,
    userId: review.userId,
    username: review.username,
    userName: displayName,
    userAvatar: review.userAvatar || null,
    userInitials: initials,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt
  };
}

function getReviewsForBook(bookId, sort = 'recent') {
  const reviews = readJson(FILES.reviews, []);
  const filtered = reviews.filter((r) => r.bookId === bookId).map(formatPublicReview);

  filtered.sort((a, b) => {
    if (sort === 'highest') {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sort === 'lowest') {
      if (a.rating !== b.rating) return a.rating - b.rating;
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return {
    reviews: filtered,
    summary: calculateRatingSummary(bookId, reviews)
  };
}

function validateReviewPayload(payload = {}) {
  const numericRating = Number(payload.rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { error: 'Rating must be an integer between 1 and 5 stars.' };
  }

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  if (!title || title.length < 2) {
    return { error: 'Review title must be at least 2 characters long.' };
  }
  if (title.length > 120) {
    return { error: 'Review title cannot exceed 120 characters.' };
  }

  const commentRaw = typeof payload.comment === 'string' ? payload.comment.trim() : '';
  if (!commentRaw || commentRaw.length < 5) {
    return { error: 'Written review must be at least 5 characters long.' };
  }
  if (commentRaw.length > 1500) {
    return { error: 'Written review cannot exceed 1500 characters.' };
  }

  return {
    rating: numericRating,
    title,
    comment: commentRaw
  };
}

function createReview(bookId, user, payload) {
  const validation = validateReviewPayload(payload);
  if (validation.error) {
    return { status: 400, error: validation.error };
  }

  const reviews = readJson(FILES.reviews, []);
  const existing = reviews.find((r) => r.bookId === bookId && r.userId === user.userId);
  if (existing) {
    return {
      status: 409,
      error: 'You have already reviewed this book. Please edit or delete your existing review.'
    };
  }

  const nowIso = new Date().toISOString();
  const newReview = {
    id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    bookId,
    userId: user.userId,
    username: user.username,
    userName: user.name || user.username,
    rating: validation.rating,
    title: validation.title,
    comment: validation.comment,
    createdAt: nowIso,
    updatedAt: nowIso
  };

  reviews.unshift(newReview);
  writeJson(FILES.reviews, reviews);

  return {
    status: 201,
    review: formatPublicReview(newReview),
    summary: calculateRatingSummary(bookId, reviews)
  };
}

function updateReview(bookId, reviewId, user, payload) {
  const validation = validateReviewPayload(payload);
  if (validation.error) {
    return { status: 400, error: validation.error };
  }

  const reviews = readJson(FILES.reviews, []);
  const idx = reviews.findIndex((r) => r.id === reviewId && r.bookId === bookId);
  if (idx === -1) {
    return { status: 404, error: 'Review not found for this book.' };
  }

  if (reviews[idx].userId !== user.userId) {
    return { status: 403, error: 'You are only allowed to edit your own review.' };
  }

  reviews[idx] = {
    ...reviews[idx],
    rating: validation.rating,
    title: validation.title,
    comment: validation.comment,
    userName: user.name || reviews[idx].userName || user.username,
    updatedAt: new Date().toISOString()
  };

  writeJson(FILES.reviews, reviews);

  return {
    status: 200,
    review: formatPublicReview(reviews[idx]),
    summary: calculateRatingSummary(bookId, reviews)
  };
}

function deleteReview(bookId, reviewId, user) {
  const reviews = readJson(FILES.reviews, []);
  const idx = reviews.findIndex((r) => r.id === reviewId && r.bookId === bookId);
  if (idx === -1) {
    return { status: 404, error: 'Review not found for this book.' };
  }

  if (reviews[idx].userId !== user.userId) {
    return { status: 403, error: 'You are only allowed to delete your own review.' };
  }

  reviews.splice(idx, 1);
  writeJson(FILES.reviews, reviews);

  return {
    status: 200,
    summary: calculateRatingSummary(bookId, reviews)
  };
}

module.exports = {
  parsePositiveBookId,
  getBookByValidId,
  calculateRatingSummary,
  getReviewsForBook,
  createReview,
  updateReview,
  deleteReview
};
