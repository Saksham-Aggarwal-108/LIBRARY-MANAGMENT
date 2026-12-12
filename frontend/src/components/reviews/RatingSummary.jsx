import { memo } from 'react';
import { StarRating } from './StarRating';

function formatAvg(avg, count) {
  if (!count) return '0';
  return Number(avg).toFixed(2).replace(/\.00$/, '.0');
}

/**
 * Displays dynamic average rating calculated strictly from user reviews,
 * total rating count, star distribution bars, and optional separated legacy rating.
 */
export const RatingSummary = memo(function RatingSummary({
  summary = {},
  legacyRating = null
}) {
  const reviewCount = Number(summary.reviewCount) || 0;
  const averageRating = reviewCount > 0 ? Number(summary.averageRating) || 0 : 0;
  const distribution = summary.distribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  return (
    <div className="review-summary-card" id="review-rating-summary">
      <div className="review-summary-score-col">
        <div className="review-summary-big-score" id="summary-average-score">
          {formatAvg(averageRating, reviewCount)}
          <span> / 5</span>
        </div>
        <StarRating value={averageRating} readOnly size={20} />
        <p className="review-summary-count" id="summary-review-count">
          {reviewCount === 0
            ? '0 ratings (No user reviews yet)'
            : `${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`}
        </p>
        {legacyRating !== null && legacyRating !== undefined && (
          <span className="review-legacy-pill" title="Pre-launch catalog estimate (separate from user reviews)">
            Legacy catalog rating: ★ {legacyRating}
          </span>
        )}
      </div>

      <div className="review-summary-bars-col" aria-label="Rating distribution breakdown">
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = Number(distribution[stars]) || 0;
          const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
          return (
            <div key={stars} className="review-bar-row">
              <span className="review-bar-label">{stars} ★</span>
              <div className="review-bar-track" aria-hidden="true">
                <div className="review-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="review-bar-count">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
