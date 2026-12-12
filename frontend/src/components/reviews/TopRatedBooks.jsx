import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { reviewService } from '../../services/reviewService';
import { BookContext } from '../../context/BookContext';
import { resolveAssetUrl } from '../../assets/assetConfig';
import { DEFAULT_BOOK_IMAGE } from '../../data/bookImages';
import { StarRating } from './StarRating';

/**
 * Displays Top Rated Books calculated dynamically from real user reviews,
 * clearly presenting review counts and reliability status.
 */
export function TopRatedBooks({ limit = 6 }) {
  const bookCtx = useContext(BookContext);
  const catalogVersionKey = bookCtx?.books?.map((b) => `${b.id}:${b.averageRating}:${b.reviewCount}`).join(',') || '';

  const [books, setBooks] = useState([]);
  const [minThreshold, setMinThreshold] = useState(2);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    reviewService
      .getTopRated(limit)
      .then((res) => {
        if (!active) return;
        setBooks(Array.isArray(res?.data) ? res.data : []);
        if (res?.minReviewThreshold) setMinThreshold(res.minReviewThreshold);
      })
      .catch(() => {
        if (!active) return;
        setBooks([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [limit, catalogVersionKey]);

  return (
    <section className="section bn-sec-lavender" id="top-rated-books-section">
      <div className="container">
        <div className="section-title-wrap scroll-reveal revealed">
          <h2 className="section-title">Top Rated Books</h2>
          <p className="section-subtitle">
            Ranked directly from genuine BookNest reader reviews (prioritizing books with {minThreshold}+ verified reviews).
          </p>
        </div>

        {loading ? (
          <div className="bn-page-loader" style={{ minHeight: '140px' }} role="status">
            <div className="bn-spinner" aria-hidden="true" />
          </div>
        ) : books.length === 0 ? (
          <div className="review-empty-state" id="top-rated-empty">
            <p>
              No community book reviews have been submitted yet. Open any book and submit the first rating to populate Top Rated Books!
            </p>
          </div>
        ) : (
          <div className="featured-books-grid">
            {books.map((book) => (
              <article key={book.id} className="premium-book-card scroll-reveal revealed">
                <div className="book-card-img-container">
                  <img
                    src={resolveAssetUrl(book.cover)}
                    alt={`Book Cover - ${book.title}`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_BOOK_IMAGE;
                    }}
                  />
                  <Link to={`/books/${book.id}`} className="btn btn-primary btn-sm book-overlay-btn">
                    Read Reviews
                  </Link>
                </div>
                <div className="book-details-body">
                  <span className="book-category-tag">
                    {book.meetsThreshold ? 'Verified Consensus' : 'Early Review'}
                  </span>
                  <h3 className="book-item-title">{book.title}</h3>
                  <p className="book-item-author">by {book.author}</p>
                  <div className="book-info-footer">
                    <StarRating value={book.averageRating} readOnly size={15} showValueLabel />
                    <span className="review-count-meta">
                      ({book.reviewCount} {book.reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
