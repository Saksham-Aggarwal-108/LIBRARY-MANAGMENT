import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookProvider } from '../context/BookContext';
import { NotificationProvider, useNotification } from '../context/NotificationContext';
import { BookImageGallery } from '../components/books/BookImageGallery';
import { FeaturedBooks } from '../components/books/FeaturedBooks';
import { Books } from '../pages/Books';
import { BookDetails } from '../pages/BookDetails';
import { DashboardOverview } from '../pages/Dashboard';
import { ToastNotification } from '../components/ToastNotification';
import { bookImages, DEFAULT_BOOK_IMAGE } from '../data/bookImages';
import { setItem, getItem, removeItem, clearStorage, STORAGE_KEYS } from '../utils/storage';
import { bookService } from '../services/libraryService';

jest.mock('../services/libraryService', () => ({
  bookService: {
    getAll: jest.fn(),
    borrow: jest.fn(),
    reserve: jest.fn(),
    returnBook: jest.fn(),
    cancelReservation: jest.fn()
  },
  dashboardService: {
    getData: jest.fn().mockResolvedValue({ success: true, data: { borrowings: [], reservations: [] } })
  }
}));

describe('BookNest React Concepts: storage, Image Arrays, BookContext, NotificationContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearStorage();
  });

  test('storage utility serializes, parses, handles corrupt JSON, removes keys, and clears storage', () => {
    expect(setItem(STORAGE_KEYS.VIEW_MODE, 'list')).toBe(true);
    expect(getItem(STORAGE_KEYS.VIEW_MODE, 'grid')).toBe('list');

    expect(setItem(STORAGE_KEYS.RECENTLY_VIEWED, [1, 3, 5])).toBe(true);
    expect(getItem(STORAGE_KEYS.RECENTLY_VIEWED, [])).toEqual([1, 3, 5]);

    localStorage.setItem('broken_json', '{not-valid-json');
    expect(getItem('broken_json', 'fallback')).toBe('{not-valid-json');

    removeItem(STORAGE_KEYS.VIEW_MODE);
    expect(getItem(STORAGE_KEYS.VIEW_MODE, 'grid')).toBe('grid');

    clearStorage();
    expect(getItem(STORAGE_KEYS.RECENTLY_VIEWED, [])).toEqual([]);
  });

  test('BookImageGallery and FeaturedBooks render image arrays via map() and switch to fallback on error', () => {
    render(
      <MemoryRouter>
        <BookImageGallery items={bookImages.slice(0, 3)} />
        <FeaturedBooks books={[]} ids={[1, 2, 3]} />
      </MemoryRouter>
    );

    const imgs = screen.getAllByRole('img');
    expect(imgs.length).toBeGreaterThanOrEqual(6);

    fireEvent.error(imgs[0]);
    expect(imgs[0].getAttribute('src')).toBe(DEFAULT_BOOK_IMAGE);
  });

  test('Books page toggles and persists Grid/List view mode via localStorage', async () => {
    const user = userEvent.setup();
    bookService.getAll.mockResolvedValue({
      success: true,
      data: [
        {
          id: 1,
          title: 'Good Girls Guide To Murder',
          author: 'Holly Jackson',
          category: 'Fiction',
          publishedYear: 2019,
          rating: 4.8,
          availability: true,
          description: 'Mystery novel',
          cover: 'assets/images/books/book1.jpg'
        }
      ]
    });

    render(
      <MemoryRouter initialEntries={['/books']}>
        <AuthContext.Provider value={{ user: null, isAuthenticated: false, authLoading: false }}>
          <BookProvider>
            <Books />
          </BookProvider>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Good Girls Guide To Murder')).toBeInTheDocument();
    });

    const listBtn = screen.getByRole('button', { name: 'List' });
    await user.click(listBtn);
    expect(listBtn).toHaveAttribute('aria-pressed', 'true');
    expect(getItem(STORAGE_KEYS.VIEW_MODE)).toBe('list');
  });

  test('BookDetails stores recently viewed book ID and DashboardOverview renders Recently Viewed Books', async () => {
    bookService.getAll.mockResolvedValue({
      success: true,
      data: [
        {
          id: 1,
          title: 'Good Girls Guide To Murder',
          author: 'Holly Jackson',
          category: 'Fiction',
          publishedYear: 2019,
          rating: 4.8,
          availability: true,
          cover: 'assets/images/books/book1.jpg'
        }
      ]
    });

    const authValue = {
      user: { id: 'u1', username: 'student', name: 'Jane Student' },
      isAuthenticated: true,
      authLoading: false
    };

    const detailsRender = render(
      <MemoryRouter initialEntries={['/books/1']}>
        <NotificationProvider>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route path="/books/:id" element={<BookDetails />} />
            </Routes>
          </AuthContext.Provider>
        </NotificationProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Good Girls Guide To Murder' })).toBeInTheDocument();
    });
    expect(getItem(STORAGE_KEYS.RECENTLY_VIEWED, [])).toContain(1);
    detailsRender.unmount();

    function OutletWrapper({ children }) {
      return (
        <Routes>
          <Route element={<Outlet context={{ user: authValue.user, stats: {}, recentlyViewedBooks: [] }} />}>
            <Route path="/" element={children} />
          </Route>
        </Routes>
      );
    }

    render(
      <MemoryRouter initialEntries={['/']}>
        <NotificationProvider>
          <AuthContext.Provider value={authValue}>
            <OutletWrapper>
              <DashboardOverview />
            </OutletWrapper>
          </AuthContext.Provider>
        </NotificationProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Recently Viewed Books')).toBeInTheDocument();
    expect(screen.getByText('Good Girls Guide To Murder')).toBeInTheDocument();
  });

  test('NotificationProvider renders success and error notifications globally', async () => {
    const user = userEvent.setup();
    function Trigger() {
      const { notifySuccess, notifyError } = useNotification();
      return (
        <>
          <button type="button" onClick={() => notifySuccess('Saved book!')}>
            Trigger Success
          </button>
          <button type="button" onClick={() => notifyError('Save failed')}>
            Trigger Error
          </button>
        </>
      );
    }

    render(
      <NotificationProvider>
        <Trigger />
        <ToastNotification />
      </NotificationProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Trigger Success' }));
    expect(screen.getByRole('status')).toHaveTextContent('Saved book!');

    await user.click(screen.getByRole('button', { name: 'Trigger Error' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Save failed');
  });
});
