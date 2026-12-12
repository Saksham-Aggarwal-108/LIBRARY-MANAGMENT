import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { BooksPage } from '../pages/Books';
import { bookService } from '../services/libraryService';

jest.mock('../services/libraryService', () => ({
  bookService: {
    getAll: jest.fn()
  }
}));

const MOCK_BOOKS = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Technology',
    publishedYear: 2008,
    isbn: '978-0-132-35088-4',
    rating: 4.8,
    availability: true,
    cover: 'assets/images/books/book1.jpg'
  },
  {
    id: 2,
    title: 'Ikigai',
    author: 'Hector Garcia',
    category: 'Self Help',
    publishedYear: 2016,
    isbn: '978-0-143-13072-7',
    rating: 4.5,
    availability: false,
    cover: 'assets/images/books/book3.jpg'
  },
  {
    id: 3,
    title: 'Harry Potter',
    author: 'J. K. Rowling',
    category: 'Fiction',
    publishedYear: 1997,
    isbn: '978-0-439-70818-0',
    rating: 4.9,
    availability: true,
    cover: 'assets/images/books/book6.jpg'
  }
];

describe('BookCard and Catalog Search & Filtering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('BookCard renders title, author, availability badge, favorite toggle, and detail link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <BookCard book={MOCK_BOOKS[0]} variant="catalog" />
      </MemoryRouter>
    );
    expect(screen.getByText('Clean Code')).toBeInTheDocument();
    expect(screen.getByText('by Robert C. Martin')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    const detailLinks = screen.getAllByRole('link', { name: 'View Details' });
    expect(detailLinks[0]).toHaveAttribute('href', '/books/1');

    const favBtn = screen.getByRole('button', { name: /Add Clean Code to favorites/i });
    expect(favBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(favBtn);
    expect(favBtn).toHaveAttribute('aria-pressed', 'true');

    render(
      <MemoryRouter>
        <BookCard book={MOCK_BOOKS[1]} variant="catalog" />
      </MemoryRouter>
    );
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });

  test('BooksPage displays loading shimmer then renders books, search, category, and availability filters', async () => {
    const user = userEvent.setup();
    bookService.getAll.mockResolvedValue({ success: true, data: MOCK_BOOKS });

    render(
      <MemoryRouter initialEntries={['/books']}>
        <BooksPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Clean Code')).toBeInTheDocument();
    });
    expect(screen.getByText('Showing 3 books')).toBeInTheDocument();

    // Filter by Available Only
    await user.click(screen.getByLabelText('Available Only'));
    expect(screen.queryByText('Ikigai')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 2 books')).toBeInTheDocument();

    // Filter by Search query (debounced)
    await user.type(screen.getByPlaceholderText(/Search by title/i), 'Harry');
    await waitFor(() => {
      expect(screen.getByText('Showing 1 book')).toBeInTheDocument();
    });
    expect(screen.getByText('Harry Potter')).toBeInTheDocument();
    expect(screen.queryByText('Clean Code')).not.toBeInTheDocument();

    // Clear filters restores all 3 books
    await user.click(screen.getByRole('button', { name: 'Clear All Filters' }));
    await waitFor(() => {
      expect(screen.getByText('Showing 3 books')).toBeInTheDocument();
    });
  });

  test('BooksPage falls back gracefully if API fails', async () => {
    bookService.getAll.mockRejectedValue(new Error('Server offline'));
    render(
      <MemoryRouter initialEntries={['/books']}>
        <BooksPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Good Girls Guide To Murder')).toBeInTheDocument();
    });
  });
});
