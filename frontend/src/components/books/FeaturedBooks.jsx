import { memo, useMemo } from 'react';
import { BookCard } from './BookCard';
import { bookImages } from '../../data/bookImages';

/**
 * Renders featured BookNest volumes via Array.prototype.map() using live books when loaded
 * and curated image array fallback entries seamlessly.
 */
export const FeaturedBooks = memo(function FeaturedBooks({ books = [], ids = [1, 2, 3] }) {
  const featuredList = useMemo(() => {
    const resolved = ids
      .map((id) => books.find((b) => b.id === id))
      .filter(Boolean);

    if (resolved.length > 0) return resolved;

    return bookImages
      .filter((item) => ids.includes(item.id))
      .map((item) => ({
        ...item,
        cover: item.image,
        availability: true
      }));
  }, [books, ids]);

  return (
    <div className="featured-books-grid">
      {featuredList.map((book) => (
        <BookCard key={book.id} book={book} variant="featured" />
      ))}
    </div>
  );
});
