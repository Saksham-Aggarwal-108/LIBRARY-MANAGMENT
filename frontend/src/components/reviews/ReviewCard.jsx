import { useState, memo } from 'react';
import { StarRating } from './StarRating';
import { ConfirmationDialog } from '../ConfirmationDialog';

export const ReviewCard = memo(function ReviewCard({
  review,
  isOwner = false,
  busy = false,
  onEdit,
  onDelete
}) {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const dateText = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : '';
  const wasEdited =
    review.updatedAt && review.createdAt && review.updatedAt !== review.createdAt;

  const handleConfirmDelete = async () => {
    setConfirmDeleteOpen(false);
    await onDelete?.(review.id);
  };

  return (
    <>
      <article className={`review-card ${isOwner ? 'is-own-review' : ''}`} data-review-id={review.id}>
        <div className="review-card-header">
          <div className="review-author-wrap">
            {review.userAvatar ? (
              <img
                src={review.userAvatar}
                alt={`${review.userName}'s avatar`}
                className="review-avatar-img"
              />
            ) : (
              <div className="review-avatar-initials" aria-hidden="true">
                {review.userInitials || 'BM'}
              </div>
            )}
            <div>
              <div className="review-author-line">
                <strong className="review-author-name">{review.userName}</strong>
                {isOwner && <span className="review-owner-badge">Your Review</span>}
              </div>
              <div className="review-meta-line">
                <StarRating value={review.rating} readOnly size={15} />
                <span className="review-date-text">
                  {dateText}
                  {wasEdited ? ' (Edited)' : ''}
                </span>
              </div>
            </div>
          </div>

          {isOwner && (
            <div className="review-owner-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={busy}
                onClick={() => onEdit?.(review)}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                disabled={busy}
                onClick={() => setConfirmDeleteOpen(true)}
              >
                Delete
              </button>
            </div>
          )}
        </div>

        <h4 className="review-card-title">{review.title}</h4>
        <p className="review-card-comment">{review.comment}</p>
      </article>

      <ConfirmationDialog
        isOpen={confirmDeleteOpen}
        title="Delete Your Review"
        message="Are you sure you want to permanently remove your review and rating for this book?"
        confirmText="Delete Review"
        loading={busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
});
