import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { StarRating } from './StarRating';

const MAX_COMMENT_LENGTH = 1500;

export function ReviewForm({
  isAuthenticated = false,
  existingUserReview = null,
  editingReview = null,
  submitting = false,
  onSubmit,
  onStartEdit,
  onCancelEdit
}) {
  const location = useLocation();
  const isEditing = Boolean(editingReview);

  const [rating, setRating] = useState(editingReview ? editingReview.rating : 0);
  const [title, setTitle] = useState(editingReview ? editingReview.title : '');
  const [comment, setComment] = useState(editingReview ? editingReview.comment : '');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingReview) {
      setRating(editingReview.rating);
      setTitle(editingReview.title);
      setComment(editingReview.comment);
      setErrors({});
    } else {
      setRating(0);
      setTitle('');
      setComment('');
      setErrors({});
    }
  }, [editingReview]);

  if (!isAuthenticated) {
    const redirectParam = encodeURIComponent(location.pathname + location.search);
    return (
      <div className="review-form-card review-login-prompt" id="review-login-prompt">
        <div>
          <h3>Share Your Thoughts</h3>
          <p>Log in to rate this book and write a reader review for the BookNest community.</p>
        </div>
        <Link to={`/login?redirect=${redirectParam}`} className="btn btn-primary btn-sm">
          Log In to Write a Review
        </Link>
      </div>
    );
  }

  if (existingUserReview && !isEditing) {
    return (
      <div className="review-form-card review-already-reviewed" id="review-already-reviewed">
        <div>
          <h3>You Have Already Reviewed This Book</h3>
          <p>
            One review per member keeps ratings fair and reliable. You rated this book{' '}
            <strong>{existingUserReview.rating} / 5 stars</strong>.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onStartEdit?.(existingUserReview)}
        >
          Edit Your Review
        </button>
      </div>
    );
  }

  const validate = () => {
    const nextErrors = {};
    if (!rating || rating < 1 || rating > 5) {
      nextErrors.rating = 'Please select a star rating from 1 to 5.';
    }
    if (!title.trim() || title.trim().length < 2) {
      nextErrors.title = 'Review title must be at least 2 characters.';
    }
    if (!comment.trim() || comment.trim().length < 5) {
      nextErrors.comment = 'Please write at least 5 characters in your review.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const ok = await onSubmit?.({
      rating,
      title: title.trim(),
      comment: comment.trim()
    });

    if (ok && !isEditing) {
      setRating(0);
      setTitle('');
      setComment('');
      setErrors({});
    }
  };

  return (
    <form className="review-form-card" id="book-review-form" noValidate onSubmit={handleSubmit}>
      <div className="review-form-header">
        <h3>{isEditing ? 'Edit Your Review' : 'Write a Book Review'}</h3>
        {isEditing && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={submitting}
            onClick={onCancelEdit}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div className="form-group">
        <label>Your Star Rating</label>
        <StarRating
          value={rating}
          onChange={(val) => {
            setRating(val);
            if (errors.rating) setErrors((prev) => ({ ...prev, rating: '' }));
          }}
          size={24}
          idPrefix="review-form"
        />
        {errors.rating && (
          <span className="error-msg visible" role="alert">
            {errors.rating}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="review-title-input">Review Title</label>
        <input
          type="text"
          id="review-title-input"
          className={`form-control ${errors.title ? 'error' : ''}`}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
          }}
          maxLength={120}
          placeholder="Summarize your impression in a few words"
        />
        {errors.title && (
          <span className="error-msg visible" role="alert">
            {errors.title}
          </span>
        )}
      </div>

      <div className="form-group">
        <div className="flex-between" style={{ marginBottom: '4px' }}>
          <label htmlFor="review-comment-input" style={{ marginBottom: 0 }}>
            Written Review
          </label>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {comment.length} / {MAX_COMMENT_LENGTH}
          </span>
        </div>
        <textarea
          id="review-comment-input"
          rows={4}
          className={`form-control ${errors.comment ? 'error' : ''}`}
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            if (errors.comment) setErrors((prev) => ({ ...prev, comment: '' }));
          }}
          maxLength={MAX_COMMENT_LENGTH}
          placeholder="What did you appreciate most, and who would you recommend this book to?"
        />
        {errors.comment && (
          <span className="error-msg visible" role="alert">
            {errors.comment}
          </span>
        )}
      </div>

      <div className="review-form-actions">
        <button
          type="submit"
          id="submit-review-btn"
          className={`btn btn-primary ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          {isEditing ? 'Update Review' : 'Submit Review'}
        </button>
      </div>
    </form>
  );
}
