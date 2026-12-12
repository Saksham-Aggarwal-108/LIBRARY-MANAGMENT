import { useMemo } from 'react';
import { BookCard } from './BookCard';
import { Loading } from './Loading';

const CATEGORY_ORDER = [
  'Fiction',
  'Self Help',
  'History',
  'Biography',
  'Autobiography',
  'Technology',
  'Business & Finance'
];

export function BookGrid({ books = [], loading = false, viewMode = 'grid', onResetFilters }) {
  const groupedSections = useMemo(() => {
    const grouped = books.reduce((acc, book) => {
      if (!acc[book.category]) acc[book.category] = [];
      acc[book.category].push(book);
      return acc;
    }, {});

    const ordered = CATEGORY_ORDER.filter((cat) => grouped[cat]);
    Object.keys(grouped).forEach((cat) => {
      if (!ordered.includes(cat)) ordered.push(cat);
    });

    return ordered.map((category) => ({
      category,
      items: grouped[category]
    }));
  }, [books]);

  if (loading) {
    return <Loading variant="cards" skeletonCount={3} message="Loading books..." />;
  }

  if (books.length === 0) {
    return (
      <div className="books-catalog-container" id="books-grid">
        <div className="no-results grid-col-full" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
            No books found matching your selected search or filters.
          </p>
          {onResetFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="reset-no-results-btn"
              onClick={onResetFilters}
            >
              Reset All Filters
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="books-catalog-container" id="books-grid">
      {groupedSections.map(({ category, items }) => (
        <section key={category} className="category-section">
          <div className="category-header">
            <h2 className="category-title">{category}</h2>
            <span className="category-count">
              {items.length} {items.length === 1 ? 'book' : 'books'}
            </span>
          </div>
          <div className={viewMode === 'list' ? 'books-catalog-list' : 'books-catalog-grid'}>
            {items.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                variant={viewMode === 'list' ? 'list' : 'catalog'}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
