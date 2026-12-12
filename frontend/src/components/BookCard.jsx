import { memo, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../assets/assetConfig';
import { DEFAULT_BOOK_IMAGE } from '../data/bookImages';
import { BookContext } from '../context/BookContext';
import { StarRating } from './reviews/StarRating';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';

function HeartIcon({ filled }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export const BookCard = memo(function BookCard({ book, variant = 'catalog' }) {
  const bookCtx = useContext(BookContext);
  const [localFavorite, setLocalFavorite] = useState(() => {
    const saved = getItem(STORAGE_KEYS.FAVORITES, []);
    return book && Array.isArray(saved) ? saved.includes(book.id) : false;
  });

  if (!book) return null;

  const isFavorite = bookCtx ? bookCtx.favoriteIds.includes(book.id) : localFavorite;
  const isFeatured = variant === 'featured';
  const isList = variant === 'list';
  const coverSrc = resolveAssetUrl(book.cover || book.image);
  const detailPath = `/books/${book.id}`;

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = DEFAULT_BOOK_IMAGE;
  };

  const toggleFavorite = () => {
    if (bookCtx) {
      bookCtx.toggleFavorite(book.id);
      return;
    }
    setLocalFavorite((prev) => {
      const nextState = !prev;
      const saved = getItem(STORAGE_KEYS.FAVORITES, []);
      const current = new Set(Array.isArray(saved) ? saved : []);
      if (nextState) {
        current.add(book.id);
      } else {
        current.delete(book.id);
      }
      setItem(STORAGE_KEYS.FAVORITES, Array.from(current));
      return nextState;
    });
  };

  if (isFeatured) {
    return (
      <article className="premium-book-card scroll-reveal revealed" data-category={book.category}>
        <div className="book-card-img-container">
          <img
            src={coverSrc}
            alt={`Book Cover - ${book.title}`}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
          />
          <Link to={detailPath} className="btn btn-primary btn-sm book-overlay-btn">
            View Details
          </Link>
        </div>
        <div className="book-details-body">
          <span className="book-category-tag">{book.category}</span>
          <h3 className="book-item-title">{book.title}</h3>
          <p className="book-item-author">by {book.author}</p>
          <div className="book-info-footer">
            <span className={`badge ${book.availability ? 'badge-available' : 'badge-unavailable'}`}>
              {book.availability ? 'Available' : 'Out of Stock'}
            </span>
            {book.reviewCount > 0 ? (
              <span className="book-rating-pill">
                <StarRating value={book.averageRating} readOnly size={13} />{' '}
                {Number(book.averageRating).toFixed(2).replace(/\.00$/, '.0')} ({book.reviewCount})
              </span>
            ) : (
              <span className="book-rating-pill book-rating-pill--legacy" title="Pre-launch catalog estimate">
                0 reviews · Legacy ★ {book.legacyRating ?? book.rating ?? 'N/A'}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`book-card scroll-reveal revealed ${isList ? 'book-card--list' : ''}`.trim()}
      data-category={book.category}
    >
      <div className="book-card-img-wrap">
        <img
          src={coverSrc}
          alt={`Book Cover - ${book.title}`}
          loading="lazy"
          decoding="async"
          onError={handleImageError}
        />
        <div className="book-card-overlay">
          <Link to={detailPath} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
      <div className="book-card-content">
        <div className="book-card-meta">
          <span className="book-card-category">{book.category}</span>
          {book.reviewCount > 0 ? (
            <span className="book-card-rating">
              <StarRating value={book.averageRating} readOnly size={13} />{' '}
              {Number(book.averageRating).toFixed(2).replace(/\.00$/, '.0')} ({book.reviewCount})
            </span>
          ) : (
            <span className="book-card-rating book-card-rating--empty" title="No reader reviews yet; legacy estimate shown separately">
              0 reviews · Legacy ★ {book.legacyRating ?? book.rating ?? 'N/A'}
            </span>
          )}
        </div>
        <h3 className="book-card-title">{book.title}</h3>
        <p className="book-card-author">by {book.author}</p>
        {isList && book.description && (
          <p className="book-card-list-desc">{book.description}</p>
        )}
        <div className="book-card-footer">
          <span className={`badge ${book.availability ? 'badge-available' : 'badge-unavailable'}`}>
            {book.availability ? 'Available' : 'Out of Stock'}
          </span>
          <div className="book-card-actions">
            <button
              type="button"
              className={`book-fav-btn ${isFavorite ? 'is-favorited' : ''}`}
              aria-label={isFavorite ? `Remove ${book.title} from favorites` : `Add ${book.title} to favorites`}
              aria-pressed={isFavorite}
              onClick={toggleFavorite}
            >
              <HeartIcon filled={isFavorite} />
            </button>
            <Link to={detailPath} className="btn btn-secondary btn-sm">
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
});
