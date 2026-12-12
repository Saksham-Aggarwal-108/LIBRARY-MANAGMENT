import { useState, useEffect, useCallback, useMemo, useContext } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { BookDetailsView } from '../components/BookDetailsView';
import { bookService, dashboardService } from '../services/bookService';
import { getToken } from '../services/apiClient';
import { BookContext } from '../context/BookContext';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useReviews } from '../hooks/useReviews';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';
import fallbackBooks from '../data/books.json';

export function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast, fetchNotifications } = useToast();
  const bookCtx = useContext(BookContext);
  const recordBookView = bookCtx?.recordBookView;

  const parsedId = useMemo(() => {
    if (!id || !/^\d+$/.test(String(id).trim())) return null;
    const num = parseInt(id, 10);
    return num > 0 ? num : null;
  }, [id]);

  const reviewState = useReviews({ bookId: parsedId, autoFetch: Boolean(parsedId) });
  const [editingReview, setEditingReview] = useState(null);

  const [allBooks, setAllBooks] = useState([]);
  const [book, setBook] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [offlineError, setOfflineError] = useState(null);

  const [borrowingBusy, setBorrowingBusy] = useState(false);
  const [reservingBusy, setReservingBusy] = useState(false);
  const [returningBusy, setReturningBusy] = useState(false);

  const loadBookPage = useCallback(async () => {
    if (!parsedId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);
    setOfflineError(null);

    try {
      const [booksRes, dashRes] = await Promise.all([
        bookService.getAll(),
        getToken() ? dashboardService.getData().catch(() => null) : Promise.resolve(null)
      ]);

      const catalog = Array.isArray(booksRes?.data) ? booksRes.data : fallbackBooks;
      setAllBooks(catalog);
      setDashboardData(dashRes?.data || null);

      const matched = catalog.find((b) => b.id === parsedId);
      if (!matched) {
        setNotFound(true);
        setBook(null);
      } else {
        setBook(matched);
      }
    } catch (err) {
      setOfflineError(err.message || 'Backend server unavailable.');
      const catalog = Array.isArray(fallbackBooks) ? fallbackBooks : [];
      setAllBooks(catalog);
      const matched = catalog.find((b) => b.id === parsedId);
      if (!matched) {
        setNotFound(true);
        setBook(null);
      } else {
        setBook(matched);
      }
    } finally {
      setLoading(false);
    }
  }, [parsedId]);

  useEffect(() => {
    loadBookPage();
  }, [loadBookPage]);

  useEffect(() => {
    if (!book?.id) return;
    if (recordBookView) {
      recordBookView(book.id);
    } else {
      const saved = getItem(STORAGE_KEYS.RECENTLY_VIEWED, []);
      const list = Array.isArray(saved) ? saved : [];
      const next = [book.id, ...list.filter((itemId) => itemId !== book.id)].slice(0, 6);
      setItem(STORAGE_KEYS.RECENTLY_VIEWED, next);
    }
  }, [book?.id, recordBookView]);

  useEffect(() => {
    if (notFound) {
      document.title = 'Book Not Found | BookNest Library';
    } else if (book) {
      document.title = `${book.title} | BookNest Library`;
    } else {
      document.title = 'Book Details | BookNest Library Management System';
    }
  }, [book, notFound]);

  const activeBorrowing = useMemo(() => {
    if (!book || !dashboardData?.borrowings) return null;
    return dashboardData.borrowings.find(
      (b) => b.bookId === book.id && b.status === 'Issued' && !b.returnDate
    );
  }, [book, dashboardData]);

  const activeReservation = useMemo(() => {
    if (!book || !dashboardData?.reservations) return null;
    return dashboardData.reservations.find(
      (r) => r.bookId === book.id && r.status === 'Active'
    );
  }, [book, dashboardData]);

  const requireLoginRedirect = useCallback(
    (msg) => {
      showToast(msg, 'warning');
      const target = encodeURIComponent(`/books/${parsedId}`);
      navigate(`/login?redirect=${target}`, { replace: true });
    },
    [navigate, parsedId, showToast]
  );

  const handleBorrow = useCallback(async () => {
    if (!isAuthenticated) {
      requireLoginRedirect('Please log in first to borrow books.');
      return;
    }
    if (!book?.availability) {
      showToast('Sorry, this book is currently out of stock. You can reserve it instead.', 'error');
      return;
    }

    setBorrowingBusy(true);
    try {
      const res = await bookService.borrow(book.id);
      showToast(res.message || 'Book borrowed successfully! Due in 14 days.', 'success');
      await loadBookPage();
      fetchNotifications?.({ silent: true });
    } catch (err) {
      showToast(err.message || 'Failed to borrow book.', 'error');
    } finally {
      setBorrowingBusy(false);
    }
  }, [book, isAuthenticated, loadBookPage, requireLoginRedirect, showToast, fetchNotifications]);

  const handleReserve = useCallback(async () => {
    if (!isAuthenticated) {
      requireLoginRedirect('Please log in first to reserve books.');
      return;
    }

    setReservingBusy(true);
    try {
      const res = await bookService.reserve(book.id);
      showToast(
        res.message || 'Book reserved successfully! Track it on your dashboard.',
        'success'
      );
      await loadBookPage();
      fetchNotifications?.({ silent: true });
    } catch (err) {
      showToast(err.message || 'Failed to reserve book.', 'error');
    } finally {
      setReservingBusy(false);
    }
  }, [book, isAuthenticated, loadBookPage, requireLoginRedirect, showToast, fetchNotifications]);

  const handleReturn = useCallback(async () => {
    if (!activeBorrowing) return;
    setReturningBusy(true);
    try {
      const res = await bookService.returnBook(activeBorrowing.id);
      showToast(res.message || 'Book returned successfully!', 'success');
      await loadBookPage();
      fetchNotifications?.({ silent: true });
    } catch (err) {
      showToast(err.message || 'Failed to return book.', 'error');
    } finally {
      setReturningBusy(false);
    }
  }, [activeBorrowing, loadBookPage, showToast, fetchNotifications]);

  const handleSubmitReview = useCallback(
    async (payload) => {
      try {
        if (editingReview) {
          const res = await reviewState.editReview(editingReview.id, payload);
          showToast(res.message || 'Review updated successfully!', 'success');
          setEditingReview(null);
        } else {
          const res = await reviewState.submitReview(payload);
          showToast(res.message || 'Review submitted successfully!', 'success');
        }
        return true;
      } catch (err) {
        showToast(err.message || 'Could not save your review.', 'error');
        return false;
      }
    },
    [editingReview, reviewState, showToast]
  );

  const handleDeleteReview = useCallback(
    async (reviewId) => {
      try {
        const res = await reviewState.removeReview(reviewId);
        if (editingReview?.id === reviewId) setEditingReview(null);
        showToast(res.message || 'Review deleted.', 'info');
      } catch (err) {
        showToast(err.message || 'Failed to delete review.', 'error');
      }
    },
    [editingReview, reviewState, showToast]
  );

  return (
    <div id="book-details-page">
      <div className="header-spacer" />
      <Breadcrumb
        items={
          book
            ? [
                { label: 'Home', to: '/' },
                { label: 'Books', to: '/books' },
                { label: book.category, to: `/books?category=${encodeURIComponent(book.category)}` },
                { label: book.title }
              ]
            : [
                { label: 'Home', to: '/' },
                { label: 'Books', to: '/books' },
                { label: notFound ? 'Not Found' : 'Loading...' }
              ]
        }
      />

      <main id="main-content" className="section">
        <div className="container">
          {loading ? (
            <div className="bn-page-loader" role="status" aria-live="polite">
              <div className="bn-spinner" aria-hidden="true" />
              <p>Loading book details...</p>
            </div>
          ) : notFound || !book ? (
            <div
              className="form-card text-center"
              style={{
                maxWidth: '640px',
                margin: 'var(--spacing-xl) auto',
                padding: 'var(--spacing-xxl) var(--spacing-xl)'
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }} aria-hidden="true">
                📚
              </div>
              <h1 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-sm)' }}>Book Not Found</h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--spacing-lg)' }}>
                {id
                  ? `We could not find a book matching ID "${id}" in the BookNest catalog.`
                  : 'No valid book ID was specified in the URL.'}
              </p>
              <div className="cta-btns">
                <Link to="/books" className="btn btn-primary">
                  Browse All Books
                </Link>
                <Link to="/" className="btn btn-secondary">
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <>
              {offlineError && (
                <div
                  role="status"
                  style={{
                    backgroundColor: 'var(--accent-light)',
                    border: '1px solid var(--accent-color)',
                    color: 'var(--text-dark)',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 'var(--spacing-md)',
                    fontSize: '0.9rem'
                  }}
                >
                  Live backend API unavailable ({offlineError}). Showing cached book details.
                </div>
              )}
              <BookDetailsView
                book={book}
                allBooks={allBooks}
                activeBorrowing={activeBorrowing}
                activeReservation={activeReservation}
                borrowingBusy={borrowingBusy}
                reservingBusy={reservingBusy}
                returningBusy={returningBusy}
                onBorrow={handleBorrow}
                onReserve={handleReserve}
                onReturn={handleReturn}
                isAuthenticated={isAuthenticated}
                currentUser={user}
                reviewState={reviewState}
                editingReview={editingReview}
                onStartEditReview={(rev) => {
                  setEditingReview(rev);
                  document.getElementById('book-reviews-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                onCancelEditReview={() => setEditingReview(null)}
                onSubmitReview={handleSubmitReview}
                onDeleteReview={handleDeleteReview}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export const BookDetailsPage = BookDetails;
export default BookDetails;
