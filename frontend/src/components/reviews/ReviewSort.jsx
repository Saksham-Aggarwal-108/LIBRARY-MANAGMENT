import { memo } from 'react';

export const ReviewSort = memo(function ReviewSort({ totalCount = 0, sort = 'recent', onSortChange }) {
  return (
    <div className="review-list-toolbar">
      <h3 className="review-list-heading">
        Reader Reviews <span className="review-count-pill">({totalCount})</span>
      </h3>

      <div className="review-sort-control">
        <label htmlFor="review-sort-select">Sort reviews:</label>
        <select
          id="review-sort-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort reviews"
        >
          <option value="recent">Most Recent</option>
          <option value="highest">Highest Rated</option>
          <option value="lowest">Lowest Rated</option>
        </select>
      </div>
    </div>
  );
});
