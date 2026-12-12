import { useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { reviewService } from '../services/reviewService';
import { AuthContext } from '../context/AuthContext';
import { BookContext } from '../context/BookContext';

const EMPTY_SUMMARY = {
  averageRating: 0,
  reviewCount: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
};

/**
 * Custom React Hook encapsulating book review fetching, sorting, creation, editing,
 * deletion, duplicate-review detection, and global BookContext catalog refresh.
 */
export function useReviews({ bookId, autoFetch = true } = {}) {
  const auth = useContext(AuthContext);
  const bookCtx = useContext(BookContext);
  const currentUser = auth?.user || null;

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [sort, setSort] = useState('recent');
  const [loading, setLoading] = useState(Boolean(autoFetch && bookId));
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(
    async (sortOverride = sort) => {
      if (!bookId) return null;
      setLoading(true);
      setError(null);
      try {
        const res = await reviewService.getReviews(bookId, sortOverride);
        const list = Array.isArray(res?.data) ? res.data : [];
        setReviews(list);
        if (res?.summary) {
          setSummary(res.summary);
        } else {
          setSummary({ ...EMPTY_SUMMARY, bookId });
        }
        return res;
      } catch (err) {
        setError(err.message || 'Unable to load book reviews.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [bookId, sort]
  );

  useEffect(() => {
    if (autoFetch && bookId) {
      fetchReviews(sort);
    }
  }, [autoFetch, bookId, sort, fetchReviews]);

  const userReview = useMemo(() => {
    if (!currentUser || !reviews.length) return null;
    return (
      reviews.find(
        (r) =>
          (currentUser.id && r.userId === currentUser.id) ||
          (currentUser.username && r.username === currentUser.username)
      ) || null
    );
  }, [currentUser, reviews]);

  const submitReview = useCallback(
    async (payload) => {
      setSubmitting(true);
      try {
        const res = await reviewService.createReview(bookId, payload);
        await fetchReviews(sort);
        if (bookCtx?.refreshBooks) {
          bookCtx.refreshBooks().catch(() => {});
        }
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [bookId, sort, fetchReviews, bookCtx]
  );

  const editReview = useCallback(
    async (reviewId, payload) => {
      setSubmitting(true);
      try {
        const res = await reviewService.updateReview(bookId, reviewId, payload);
        await fetchReviews(sort);
        if (bookCtx?.refreshBooks) {
          bookCtx.refreshBooks().catch(() => {});
        }
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [bookId, sort, fetchReviews, bookCtx]
  );

  const removeReview = useCallback(
    async (reviewId) => {
      setSubmitting(true);
      try {
        const res = await reviewService.deleteReview(bookId, reviewId);
        await fetchReviews(sort);
        if (bookCtx?.refreshBooks) {
          bookCtx.refreshBooks().catch(() => {});
        }
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [bookId, sort, fetchReviews, bookCtx]
  );

  return {
    reviews,
    summary,
    sort,
    setSort,
    loading,
    error,
    submitting,
    userReview,
    refreshReviews: fetchReviews,
    submitReview,
    editReview,
    removeReview
  };
}
