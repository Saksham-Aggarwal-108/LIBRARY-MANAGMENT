import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthContext } from '../context/AuthContext';
import { DashboardStats } from '../components/DashboardStats';
import { BorrowedBooks } from '../components/BorrowedBooks';
import { ReservationCard } from '../components/ReservationCard';
import { BookDetailsPage } from '../pages/BookDetails';
import { bookService, dashboardService } from '../services/libraryService';

jest.mock('../services/libraryService', () => ({
  bookService: {
    getAll: jest.fn(),
    borrow: jest.fn(),
    reserve: jest.fn(),
    returnBook: jest.fn(),
    cancelReservation: jest.fn()
  },
  dashboardService: {
    getData: jest.fn()
  }
}));

describe('Dashboard, Borrowing, and Reservation Interactions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.setItem('bn_session_token', 'tok_valid');
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  test('DashboardStats, BorrowedBooks, and ReservationCard render and trigger confirmation dialogs', async () => {
    const user = userEvent.setup();
    const onReturn = jest.fn().mockResolvedValue({ success: true });
    const onCancel = jest.fn().mockResolvedValue({ success: true });

    render(
      <MemoryRouter>
        <DashboardStats
          stats={{ issuedCount: 2, reservedCount: 1, returnedCount: 5, overdueCount: 0 }}
        />
        <BorrowedBooks
          borrowings={[
            {
              id: 'brw_1',
              bookTitle: 'Merchant of Venice',
              bookAuthor: 'William Shakespeare',
              issueDate: '2026-07-15',
              dueDate: '2026-07-29',
              daysLeft: 5,
              isOverdue: false
            }
          ]}
          onReturnBook={onReturn}
        />
        <ReservationCard
          reservations={[
            {
              id: 'res_1',
              bookTitle: 'Harry Potter',
              bookAuthor: 'J. K. Rowling',
              reserveDate: '2026-07-20',
              status: 'Active'
            }
          ]}
          onCancelReservation={onCancel}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Merchant of Venice')).toBeInTheDocument();
    expect(screen.getByText('Harry Potter')).toBeInTheDocument();

    // Return triggers confirmation modal
    await user.click(screen.getByRole('button', { name: 'Return' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Return Book' }));
    expect(onReturn).toHaveBeenCalledWith('brw_1');

    // Cancel reservation triggers confirmation modal
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Cancel Reservation' }));
    expect(onCancel).toHaveBeenCalledWith('res_1');
  });

  test('BookDetailsPage borrows and reserves books via backend service', async () => {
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
          isbn: '978-1-496-71440-4',
          rating: 4.8,
          availability: true,
          description: 'Mystery novel',
          cover: 'assets/images/books/book1.jpg'
        }
      ]
    });
    dashboardService.getData.mockResolvedValue({
      success: true,
      data: { borrowings: [], reservations: [] }
    });
    bookService.borrow.mockResolvedValue({ success: true, message: 'Borrowed!' });
    bookService.reserve.mockResolvedValue({ success: true, message: 'Reserved!' });

    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <ThemeProvider>
          <ToastProvider>
            <AuthContext.Provider
              value={{
                user: { id: 'u1', username: 'student', name: 'Jane Student' },
                isAuthenticated: true,
                authLoading: false
              }}
            >
              <Routes>
                <Route path="/books/:id" element={<BookDetailsPage />} />
              </Routes>
            </AuthContext.Provider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Good Girls Guide To Murder' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Borrow Book' }));
    expect(bookService.borrow).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole('button', { name: 'Reserve Book' }));
    expect(bookService.reserve).toHaveBeenCalledWith(1);
  });
});
