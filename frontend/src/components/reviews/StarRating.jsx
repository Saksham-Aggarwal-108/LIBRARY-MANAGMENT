import { useState, useId, memo } from 'react';

function StarSvg({ filled, half = false, size = 18 }) {
  const gradId = useId();
  const starPath =
    'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? '#F59E0B' : half ? `url(#${gradId})` : 'none'}
      stroke={filled || half ? '#F59E0B' : 'currentColor'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {half && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="100%" y2="0">
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
      )}
      <path d={starPath} />
    </svg>
  );
}

/**
 * Reusable 5-Star Rating Component supporting read-only average display and
 * interactive hover/click star selection with accessible radio controls.
 */
export const StarRating = memo(function StarRating({
  value = 0,
  onChange = null,
  readOnly = false,
  size = 18,
  showValueLabel = false,
  idPrefix = 'star-rating'
}) {
  const [hoverRating, setHoverRating] = useState(0);
  const numericValue = Number(value) || 0;
  const activeRating = !readOnly && hoverRating > 0 ? hoverRating : numericValue;

  if (readOnly || typeof onChange !== 'function') {
    return (
      <span
        className="bn-star-rating bn-star-rating--readonly"
        aria-label={`Rated ${numericValue.toFixed(2).replace(/\.00$/, '.0')} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = numericValue >= star - 0.25;
          const half = !filled && numericValue >= star - 0.75;
          return (
            <span
              key={star}
              className={`bn-star-icon ${filled || half ? 'is-filled' : 'is-empty'}`}
            >
              <StarSvg filled={filled} half={half} size={size} />
            </span>
          );
        })}
        {showValueLabel && (
          <span className="bn-star-numeric">
            {numericValue > 0 ? numericValue.toFixed(2).replace(/\.00$/, '.0') : '0'} / 5
          </span>
        )}
      </span>
    );
  }

  return (
    <div
      className="bn-star-rating bn-star-rating--interactive"
      role="radiogroup"
      aria-label="Select star rating from 1 to 5"
      onMouseLeave={() => setHoverRating(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isHighlighted = activeRating >= star;
        const isSelected = Math.round(numericValue) === star;
        return (
          <button
            key={star}
            type="button"
            id={`${idPrefix}-star-${star}`}
            role="radio"
            aria-checked={isSelected}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            className={`bn-star-btn ${isHighlighted ? 'is-filled' : 'is-empty'}`}
            onMouseEnter={() => setHoverRating(star)}
            onClick={() => onChange(star)}
          >
            <StarSvg filled={isHighlighted} size={size} />
          </button>
        );
      })}
      <span className="bn-star-selection-text" aria-live="polite">
        {numericValue > 0 ? `${numericValue} / 5 stars selected` : 'Select a rating'}
      </span>
    </div>
  );
});
