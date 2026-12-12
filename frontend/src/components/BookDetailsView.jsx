import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../assets/assetConfig';
import { DEFAULT_BOOK_IMAGE } from '../data/bookImages';
import { BookCard } from './BookCard';
import { ConfirmationDialog } from './ConfirmationDialog';
import { StarRating } from './reviews/StarRating';
import { RatingSummary } from './reviews/RatingSummary';
import { ReviewForm } from './reviews/ReviewForm';
import { ReviewList } from './reviews/ReviewList';

export function BookDetailsView({
  book,
  allBooks = [],
  activeBorrowing = null,
  activeReservation = null,
  borrowingBusy = false,
  reservingBusy = false,
  returningBusy = false,
  onBorrow,
  onReserve,
  onReturn,
  isAuthenticated = false,
  currentUser = null,
  reviewState = null,
  editingReview = null,
  onStartEditReview,
  onCancelEditReview,
  onSubmitReview,
  onDeleteReview
}) {
  const [confirmReturnOpen, setConfirmReturnOpen] = useState(false);

  const similarBooks = useMemo(() => {
    if (!book) return [];
    const sameCategory = allBooks
      .filter((b) => b.category === book.category && b.id !== book.id)
      .slice(0, 3);
    if (sameCategory.length >= 3) return sameCategory;

    const excludedIds = new Set(sameCategory.map((b) => b.id).concat(book.id));
    const fillers = allBooks.filter((b) => !excludedIds.has(b.id)).slice(0, 3 - sameCategory.length);
    return sameCategory.concat(fillers);
  }, [book, allBooks]);

  if (!book) return null;

  const isBorrowDisabled = borrowingBusy || Boolean(activeBorrowing) || !book.availability;

  const summary = reviewState?.summary || {
    averageRating: Number(book.averageRating) || 0,
    reviewCount: Number(book.reviewCount) || 0,
    distribution: book.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  };
  const legacyRating = book.legacyRating ?? book.rating ?? null;
  const reviewCount = Number(summary.reviewCount) || 0;
  const averageRating = reviewCount > 0 ? Number(summary.averageRating) || 0 : 0;

  return (
    <>
      <section className="book-details-wrap">
        <div className="book-details-cover scroll-reveal-left revealed">
          <img
            id="detail-cover-img"
            src={resolveAssetUrl(book.cover)}
            alt={`Book Cover - ${book.title}`}
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_BOOK_IMAGE;
            }}
          />
        </div>

        <div className="book-details-info scroll-reveal revealed">
          <h1 id="detail-title">{book.title}</h1>
          <p className="book-details-author" id="detail-author">
            by {book.author}
          </p>

          <div className="book-details-meta">
            <span className="badge badge-category" id="detail-category">
              {book.category}
            </span>
            <span
              id="detail-availability"
              className={`badge ${book.availability ? 'badge-available' : 'badge-unavailable'}`}
            >
              {book.availability ? 'Available' : 'Out of Stock'}
            </span>
            <span
              className="book-card-rating"
              id="detail-rating"
              style={{ fontSize: '1.0rem', fontWeight: 600 }}
            >
              <StarRating value={averageRating} readOnly size={16} />{' '}
              {reviewCount > 0
                ? `${averageRating.toFixed(2).replace(/\.00$/, '.0')} / 5 (${reviewCount} ${
                    reviewCount === 1 ? 'review' : 'reviews'
                  })`
                : '0 / 5 (0 ratings)'}
            </span>
            {legacyRating !== null && legacyRating !== undefined && (
              <span className="review-legacy-pill" title="Pre-launch catalog estimate">
                Legacy: ★ {legacyRating}
              </span>
            )}
          </div>

          <div className="book-description-box">
            <h3>Synopsis</h3>
            <p id="detail-desc">{book.description}</p>
          </div>

          <table className="book-spec-table">
            <tbody>
              <tr>
                <td>ISBN-13</td>
                <td id="spec-isbn">{book.isbn || 'N/A'}</td>
              </tr>
              <tr>
                <td>Published Year</td>
                <td id="spec-year">{book.publishedYear || 'N/A'}</td>
              </tr>
              <tr>
                <td>Page Count</td>
                <td id="spec-pages">{book.pages ? `${book.pages} pages` : 'N/A'}</td>
              </tr>
              <tr>
                <td>Publisher</td>
                <td id="spec-publisher">{book.publisher || 'N/A'}</td>
              </tr>
              <tr>
                <td>Language</td>
                <td id="spec-language">{book.language || 'English'}</td>
              </tr>
            </tbody>
          </table>

          <div className="book-action-panel">
            <button
              type="button"
              id="borrow-btn"
              className={`btn btn-primary ${borrowingBusy ? 'btn-loading' : ''}`}
              disabled={isBorrowDisabled}
              style={isBorrowDisabled ? { opacity: 0.65 } : undefined}
              title={!book.availability && !activeBorrowing ? 'This book is currently out of stock' : undefined}
              onClick={onBorrow}
            >
              {activeBorrowing ? 'Currently Borrowed' : 'Borrow Book'}
            </button>

            <button
              type="button"
              id="reserve-btn"
              className={`btn btn-secondary ${reservingBusy ? 'btn-loading' : ''}`}
              disabled={reservingBusy || Boolean(activeReservation)}
              style={activeReservation ? { opacity: 0.7 } : undefined}
              onClick={onReserve}
            >
              {activeReservation ? 'Reserved' : 'Reserve Book'}
            </button>

            {activeBorrowing && (
              <button
                type="button"
                id="return-btn"
                className={`btn btn-primary btn-return-book ${returningBusy ? 'btn-loading' : ''}`}
                disabled={returningBusy}
                onClick={() => setConfirmReturnOpen(true)}
              >
                Return Book Now
              </button>
            )}

            <Link to="/books" className="btn btn-secondary">
              Back to Catalog
            </Link>
          </div>
        </div>
      </section>

      <section className="section review-section" id="book-reviews-section" style={{ paddingBottom: 0 }}>
        <div className="section-title-wrap scroll-reveal revealed" style={{ textAlign: 'left', marginBottom: 'var(--spacing-lg)' }}>
          <h2 className="section-title" style={{ fontSize: '1.85rem' }}>
            Ratings &amp; Reader Reviews
          </h2>
          <p className="section-subtitle">
            Authentic star ratings and written feedback submitted by BookNest library members.
          </p>
        </div>

        <RatingSummary summary={summary} legacyRating={legacyRating} />

        {reviewState && (
          <>
            <ReviewForm
              isAuthenticated={isAuthenticated}
              existingUserReview={reviewState.userReview}
              editingReview={editingReview}
              submitting={reviewState.submitting}
              onSubmit={onSubmitReview}
              onStartEdit={onStartEditReview}
              onCancelEdit={onCancelEditReview}
            />

            <ReviewList
              reviews={reviewState.reviews}
              totalCount={summary.reviewCount}
              sort={reviewState.sort}
              onSortChange={reviewState.setSort}
              loading={reviewState.loading}
              error={reviewState.error}
              currentUser={currentUser}
              busy={reviewState.submitting}
              onEditReview={onStartEditReview}
              onDeleteReview={onDeleteReview}
            />
          </>
        )}
      </section>

      <section className="section" style={{ marginTop: 'var(--spacing-xl)', paddingBottom: 0 }}>
        <div className="section-title-wrap scroll-reveal revealed">
          <h2 className="section-title" style={{ fontSize: '1.8rem' }}>
            You May Also Like
          </h2>
          <p className="section-subtitle">Recommended publications from the same educational genre.</p>
        </div>
        <div className="featured-books-grid" id="similar-books-grid">
          {similarBooks.map((item) => (
            <BookCard key={item.id} book={item} variant="catalog" />
          ))}
        </div>
      </section>

      <ConfirmationDialog
        isOpen={confirmReturnOpen}
        title="Return Book"
        message={`Are you sure you want to return "${book.title}" to the library inventory?`}
        confirmText="Return Book"
        cancelText="Cancel"
        loading={returningBusy}
        onCancel={() => setConfirmReturnOpen(false)}
        onConfirm={async () => {
          setConfirmReturnOpen(false);
          if (onReturn) await onReturn();
        }}
      />
    </>
  );
}
