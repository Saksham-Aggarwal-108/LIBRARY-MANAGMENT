import { request } from './apiClient';

/**
 * Promise-based Review & Ranking API Service
 * Connects strictly to Express backend review and book ranking endpoints.
 */
export const reviewService = {
  getReviews(bookId, sort = 'recent') {
    const qs = new URLSearchParams({ sort }).toString();
    return request(`/books/${bookId}/reviews?${qs}`, { method: 'GET' });
  },

  getRatingSummary(bookId) {
    return request(`/books/${bookId}/rating-summary`, { method: 'GET' });
  },

  createReview(bookId, payload) {
    return request(`/books/${bookId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateReview(bookId, reviewId, payload) {
    return request(`/books/${bookId}/reviews/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  deleteReview(bookId, reviewId) {
    return request(`/books/${bookId}/reviews/${reviewId}`, {
      method: 'DELETE'
    });
  },

  getTopRated(limit = 6) {
    return request(`/books/top-rated?limit=${encodeURIComponent(limit)}`, { method: 'GET' });
  },

  getMostPopular(limit = 6) {
    return request(`/books/most-popular?limit=${encodeURIComponent(limit)}`, { method: 'GET' });
  }
};
