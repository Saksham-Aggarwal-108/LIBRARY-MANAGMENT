import { useState, useEffect } from 'react';
import { ReviewSort } from './ReviewSort';
import { ReviewCard } from './ReviewCard';

const PAGE_SIZE = 5;

export function ReviewList({
  reviews = [],
  totalCount = 0,
  sort = 'recent',
  onSortChange,
  loading = false,
  error = null,
  currentUser = null,
  busy = false,
  onEditReview,
  onDeleteReview
}) {
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [sort, reviews.length]);

  const displayed = reviews.slice(0, visibleLimit);
  const hasMore = reviews.length > visibleLimit;

  return (
    <div className="review-list-section">
      <ReviewSort totalCount={totalCount} sort={sort} onSortChange={onSortChange} />

      {error && (
        <div className="review-error-banner" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="review-loading-box" role="status">
          <div className="bn-spinner" aria-hidden="true" />
          <p>Loading reader reviews...</p>
        </div>
      ) : displayed.length === 0 ? (
        <div className="review-empty-state" id="reviews-empty-state">
          <p>No user reviews have been submitted for this book yet. Be the first reader to review it!</p>
        </div>
      ) : (
        <div className="review-cards-stack">
          {displayed.map((review) => {
            const isOwner = Boolean(
              currentUser &&
                ((currentUser.id && review.userId === currentUser.id) ||
                  (currentUser.username && review.username === currentUser.username))
            );
            return (
              <ReviewCard
                key={review.id}
                review={review}
                isOwner={isOwner}
                busy={busy}
                onEdit={onEditReview}
                onDelete={onDeleteReview}
              />
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="text-center" style={{ marginTop: 'var(--spacing-md)' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
          >
            Load More Reviews ({reviews.length - visibleLimit} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
