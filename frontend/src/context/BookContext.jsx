import { createContext, useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { bookService, dashboardService } from '../services/bookService';
import { getToken } from '../services/apiClient';
import { AuthContext } from './AuthContext';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';
import fallbackBooks from '../data/books.json';

export const BookContext = createContext(null);

const MAX_RECENTLY_VIEWED = 6;

/**
 * Global Context managing catalog books, borrowings, reservations, favorites,
 * recently viewed books, and catalog view-mode preference backed by localStorage.
 */
export function BookProvider({ children }) {
  const auth = useContext(AuthContext);
  const isAuthenticated = Boolean(auth?.isAuthenticated);

  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState(null);

  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState(null);

  const [viewMode, setViewModeState] = useState(() => {
    const saved = getItem(STORAGE_KEYS.VIEW_MODE, 'grid');
    return saved === 'list' ? 'list' : 'grid';
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => {
    const saved = getItem(STORAGE_KEYS.RECENTLY_VIEWED, []);
    return Array.isArray(saved) ? saved.filter((id) => Number.isInteger(id)) : [];
  });

  const [favoriteIds, setFavoriteIds] = useState(() => {
    const saved = getItem(STORAGE_KEYS.FAVORITES, []);
    return Array.isArray(saved) ? saved : [];
  });

  const setViewMode = useCallback((mode) => {
    const normalized = mode === 'list' ? 'list' : 'grid';
    setViewModeState(normalized);
    setItem(STORAGE_KEYS.VIEW_MODE, normalized);
  }, []);

  const recordBookView = useCallback((bookId) => {
    const numId = Number(bookId);
    if (!Number.isInteger(numId) || numId <= 0) return;
    setRecentlyViewedIds((prev) => {
      const next = [numId, ...prev.filter((id) => id !== numId)].slice(0, MAX_RECENTLY_VIEWED);
      setItem(STORAGE_KEYS.RECENTLY_VIEWED, next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((bookId) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(bookId);
      const next = exists ? prev.filter((id) => id !== bookId) : [...prev, bookId];
      setItem(STORAGE_KEYS.FAVORITES, next);
      return next;
    });
  }, []);

  const fetchBooks = useCallback(async () => {
    setBooksLoading(true);
    setBooksError(null);
    try {
      const res = await bookService.getAll();
      if (res && Array.isArray(res.data)) {
        setBooks(res.data);
        return res.data;
      }
      setBooks(fallbackBooks);
      return fallbackBooks;
    } catch (err) {
      setBooksError(err.message || 'Failed to load books');
      setBooks(fallbackBooks);
      return fallbackBooks;
    } finally {
      setBooksLoading(false);
    }
  }, []);

  const fetchDashboard = useCallback(async () => {
    if (!getToken()) {
      setDashboardData(null);
      return null;
    }
    setDashboardLoading(true);
    setDashboardError(null);
    try {
      const res = await dashboardService.getData();
      if (res && res.success && res.data) {
        setDashboardData(res.data);
        return res.data;
      }
      throw new Error('Invalid dashboard payload');
    } catch (err) {
      setDashboardError(err.message || 'Error loading dashboard records.');
      return null;
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    if (isAuthenticated && getToken()) {
      fetchDashboard();
    } else {
      setDashboardData(null);
      setDashboardError(null);
    }
  }, [isAuthenticated, fetchDashboard]);

  const borrowBook = useCallback(
    async (bookId) => {
      const res = await bookService.borrow(bookId);
      await Promise.all([fetchBooks(), fetchDashboard()]);
      return res;
    },
    [fetchBooks, fetchDashboard]
  );

  const reserveBook = useCallback(
    async (bookId) => {
      const res = await bookService.reserve(bookId);
      await Promise.all([fetchBooks(), fetchDashboard()]);
      return res;
    },
    [fetchBooks, fetchDashboard]
  );

  const returnBorrowedBook = useCallback(
    async (borrowingId) => {
      const res = await bookService.returnBook(borrowingId);
      await Promise.all([fetchBooks(), fetchDashboard()]);
      return res;
    },
    [fetchBooks, fetchDashboard]
  );

  const cancelReservation = useCallback(
    async (reservationId) => {
      const res = await bookService.cancelReservation(reservationId);
      await Promise.all([fetchBooks(), fetchDashboard()]);
      return res;
    },
    [fetchBooks, fetchDashboard]
  );

  const recentlyViewedBooks = useMemo(() => {
    if (!books.length || !recentlyViewedIds.length) return [];
    return recentlyViewedIds.map((id) => books.find((b) => b.id === id)).filter(Boolean);
  }, [books, recentlyViewedIds]);

  const dashboardDerived = useMemo(() => {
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
      dashboardUser: dashboardData?.user || null,
      stats,
      borrowings,
      reservations,
      activeBorrowings,
      returnedHistory,
      activeReservations
    };
  }, [dashboardData]);

  const value = useMemo(
    () => ({
      books,
      setBooks,
      booksLoading,
      booksError,
      refreshBooks: fetchBooks,
      viewMode,
      setViewMode,
      recentlyViewedIds,
      recentlyViewedBooks,
      recordBookView,
      favoriteIds,
      toggleFavorite,
      borrowBook,
      reserveBook,
      returnBorrowedBook,
      cancelReservation,
      dashboardLoading,
      dashboardError,
      refreshDashboard: fetchDashboard,
      ...dashboardDerived
    }),
    [
      books,
      booksLoading,
      booksError,
      fetchBooks,
      viewMode,
      setViewMode,
      recentlyViewedIds,
      recentlyViewedBooks,
      recordBookView,
      favoriteIds,
      toggleFavorite,
      borrowBook,
      reserveBook,
      returnBorrowedBook,
      cancelReservation,
      dashboardLoading,
      dashboardError,
      fetchDashboard,
      dashboardDerived
    ]
  );

  return <BookContext.Provider value={value}>{children}</BookContext.Provider>;
}

export function useBookContext() {
  return useContext(BookContext);
}
