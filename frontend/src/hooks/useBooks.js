import { useState, useEffect, useCallback, useContext } from 'react';
import { bookService } from '../services/bookService';
import { BookContext } from '../context/BookContext';
import fallbackBooks from '../data/books.json';

/**
 * Provides catalog books and loading/error state.
 * Shares global BookContext state when inside <BookProvider>, with standalone fallback.
 */
export function useBooks({ autoFetch = true } = {}) {
  const ctx = useContext(BookContext);

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(!ctx && autoFetch);
  const [error, setError] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bookService.getAll();
      if (res && Array.isArray(res.data)) {
        setBooks(res.data);
        return res.data;
      }
      setBooks(fallbackBooks);
      return fallbackBooks;
    } catch (err) {
      setError(err.message || 'Failed to load books');
      setBooks(fallbackBooks);
      return fallbackBooks;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ctx && autoFetch) {
      fetchBooks();
    }
  }, [ctx, autoFetch, fetchBooks]);

  if (ctx) {
    return {
      books: ctx.books,
      setBooks: ctx.setBooks,
      loading: ctx.booksLoading,
      error: ctx.booksError,
      refetchBooks: ctx.refreshBooks,
      viewMode: ctx.viewMode,
      setViewMode: ctx.setViewMode,
      recentlyViewedBooks: ctx.recentlyViewedBooks,
      recordBookView: ctx.recordBookView,
      favoriteIds: ctx.favoriteIds,
      toggleFavorite: ctx.toggleFavorite
    };
  }

  return {
    books,
    setBooks,
    loading,
    error,
    refetchBooks: fetchBooks
  };
}
