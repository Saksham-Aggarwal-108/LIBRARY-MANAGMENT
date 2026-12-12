import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { reviewService } from '../../services/reviewService';
import { BookContext } from '../../context/BookContext';
import { resolveAssetUrl } from '../../assets/assetConfig';
import { DEFAULT_BOOK_IMAGE } from '../../data/bookImages';

/**
 * Displays Most Popular Books ordered strictly by real borrowing transactions
 * recorded in the backend borrowings dataset.
 */
export function PopularBooks({ limit = 6 }) {
  const bookCtx = useContext(BookContext);
  const borrowVersionKey =
    bookCtx?.books?.map((b) => `${b.id}:${b.borrowCount || 0}`).join(',') || '';

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    reviewService
      .getMostPopular(limit)
      .then((res) => {
        if (!active) return;
        setBooks(Array.isArray(res?.data) ? res.data : []);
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
  }, [limit, borrowVersionKey]);

  return (
    <section className="section bn-sec-sky" id="most-popular-books-section">
      <div className="container">
        <div className="section-title-wrap scroll-reveal revealed">
          <h2 className="section-title">Most Popular Books</h2>
          <p className="section-subtitle">
            Ordered by real circulation demand across BookNest member borrowing records.
          </p>
        </div>

        {loading ? (
          <div className="bn-page-loader" style={{ minHeight: '140px' }} role="status">
            <div className="bn-spinner" aria-hidden="true" />
          </div>
        ) : books.length === 0 ? (
          <div className="review-empty-state" id="popular-books-empty">
            <p>Borrowing trends will appear here as members check out books from the catalog.</p>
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
                    View Details
                  </Link>
                </div>
                <div className="book-details-body">
                  <span className="book-category-tag">{book.category}</span>
                  <h3 className="book-item-title">{book.title}</h3>
                  <p className="book-item-author">by {book.author}</p>
                  <div className="book-info-footer">
                    <span className="popularity-pill">
                      🔥 {book.borrowCount} {book.borrowCount === 1 ? 'borrow' : 'borrows'}
                    </span>
                    <span className="review-count-meta">
                      {book.distinctBorrowerCount || 1}{' '}
                      {(book.distinctBorrowerCount || 1) === 1 ? 'reader' : 'readers'}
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
