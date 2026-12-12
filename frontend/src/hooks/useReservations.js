import { useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { bookService, dashboardService } from '../services/bookService';
import { BookContext } from '../context/BookContext';

/**
 * Manages user borrowings, reservations, returns, cancellations, and dashboard statistics.
 * Delegates to shared BookContext when mounted inside <BookProvider>.
 */
export function useReservations({ autoFetch = true } = {}) {
  const ctx = useContext(BookContext);

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(!ctx && autoFetch);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getData();
      if (res && res.success && res.data) {
        setDashboardData(res.data);
        return res.data;
      }
      throw new Error('Invalid dashboard payload');
    } catch (err) {
      setError(err.message || 'Error loading dashboard records.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ctx && autoFetch) {
      fetchDashboard();
    }
  }, [ctx, autoFetch, fetchDashboard]);

  const returnBorrowedBook = useCallback(
    async (borrowingId) => {
      if (ctx) return ctx.returnBorrowedBook(borrowingId);
      const res = await bookService.returnBook(borrowingId);
      await fetchDashboard();
      return res;
    },
    [ctx, fetchDashboard]
  );

  const cancelReservation = useCallback(
    async (reservationId) => {
      if (ctx) return ctx.cancelReservation(reservationId);
      const res = await bookService.cancelReservation(reservationId);
      await fetchDashboard();
      return res;
    },
    [ctx, fetchDashboard]
  );

  const derived = useMemo(() => {
    const borrowings = dashboardData?.borrowings || [];
    const reservations = dashboardData?.reservations || [];
    const activeBorrowings = borrowings.filter((b) => b.status === 'Issued' && !b.returnDate);
    const returnedHistory = borrowings.filter((b) => b.status === 'Returned' || b.returnDate);
    const activeReservations = reservations.filter((r) => r.status === 'Active');
    const stats = dashboardData?.stats || {
      issuedCount: activeBorrowings.length,
      reservedCount: activeReservations.length,
      returnedCount: returnedHistory.length,
      overdueCount: activeBorrowings.filter((b) => b.isOverdue).length
    };
    return {
      user: dashboardData?.user || null,
      stats,
      borrowings,
      reservations,
      activeBorrowings,
      returnedHistory,
      activeReservations
    };
  }, [dashboardData]);

  if (ctx) {
    return {
      user: ctx.dashboardUser,
      stats: ctx.stats,
      borrowings: ctx.borrowings,
      reservations: ctx.reservations,
      activeBorrowings: ctx.activeBorrowings,
      returnedHistory: ctx.returnedHistory,
      activeReservations: ctx.activeReservations,
      recentlyViewedBooks: ctx.recentlyViewedBooks,
      loading: ctx.dashboardLoading,
      error: ctx.dashboardError,
      refreshDashboard: ctx.refreshDashboard,
      returnBorrowedBook,
      cancelReservation
    };
  }

  return {
    ...derived,
    recentlyViewedBooks: [],
    loading,
    error,
    refreshDashboard: fetchDashboard,
    returnBorrowedBook,
    cancelReservation
  };
}
