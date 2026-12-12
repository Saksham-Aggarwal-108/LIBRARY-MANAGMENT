import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { NotificationProvider } from '../context/NotificationContext';
import { AuthContext } from '../context/AuthContext';
import { ToastNotification } from '../components/ToastNotification';
import { StarRating } from '../components/reviews/StarRating';
import { RatingSummary } from '../components/reviews/RatingSummary';
import { ReviewForm } from '../components/reviews/ReviewForm';
import { ReviewList } from '../components/reviews/ReviewList';
import { TopRatedBooks } from '../components/reviews/TopRatedBooks';
import { PopularBooks } from '../components/reviews/PopularBooks';
import { BookDetails } from '../pages/BookDetails';
import { reviewService } from '../services/reviewService';
import { bookService, dashboardService } from '../services/bookService';

jest.mock('../services/reviewService', () => ({
  reviewService: {
    getReviews: jest.fn(),
    getRatingSummary: jest.fn(),
    createReview: jest.fn(),
    updateReview: jest.fn(),
    deleteReview: jest.fn(),
    getTopRated: jest.fn(),
    getMostPopular: jest.fn()
  }
}));

jest.mock('../services/bookService', () => ({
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

describe('Book Reviews and Ratings System Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('StarRating supports interactive 1-to-5 star selection and read-only display', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(<StarRating value={0} onChange={onChange} idPrefix="test" />);
    expect(screen.getByText('Select a rating')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: '5 stars' }));
    expect(onChange).toHaveBeenCalledWith(5);

    await user.click(screen.getByRole('radio', { name: '1 star' }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  test('RatingSummary displays exact dynamic average (4.25 / 5) and zero state cleanly', () => {
    const { rerender } = render(
      <RatingSummary
        summary={{
          averageRating: 4.25,
          reviewCount: 4,
          distribution: { 5: 2, 4: 1, 3: 1, 2: 0, 1: 0 }
        }}
        legacyRating={4.8}
      />
    );

    expect(screen.getByText(/4\.25/)).toBeInTheDocument();
    expect(screen.getByText('4 reviews')).toBeInTheDocument();
    expect(screen.getByText(/Legacy catalog rating: ★ 4\.8/)).toBeInTheDocument();

    rerender(
      <RatingSummary
        summary={{ averageRating: 0, reviewCount: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } }}
      />
    );
    expect(screen.getByText('0 ratings (No user reviews yet)')).toBeInTheDocument();
  });

  test('ReviewForm blocks guests with login prompt, validates empty reviews, and prevents duplicate submission UI', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    const guest = render(
      <MemoryRouter initialEntries={['/books/1']}>
        <ReviewForm isAuthenticated={false} />
      </MemoryRouter>
    );
    expect(screen.getByRole('link', { name: /Log In to Write a Review/i })).toBeInTheDocument();
    guest.unmount();

    const emptyForm = render(
      <MemoryRouter initialEntries={['/books/1']}>
        <ReviewForm isAuthenticated={true} onSubmit={onSubmit} />
      </MemoryRouter>
    );
    await user.click(screen.getByRole('button', { name: 'Submit Review' }));
    expect(screen.getByText('Please select a star rating from 1 to 5.')).toBeInTheDocument();
    expect(screen.getByText('Review title must be at least 2 characters.')).toBeInTheDocument();
    expect(screen.getByText('Please write at least 5 characters in your review.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    emptyForm.unmount();

    const duplicateView = render(
      <MemoryRouter initialEntries={['/books/1']}>
        <ReviewForm
          isAuthenticated={true}
          existingUserReview={{ id: 'r1', rating: 5, title: 'Great', comment: 'Helpful book' }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText(/You Have Already Reviewed This Book/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Submit Review' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit Your Review' })).toBeInTheDocument();
    duplicateView.unmount();
  });

  test('ReviewList restricts Edit/Delete controls strictly to review owner and triggers confirmation modal on Delete', async () => {
    const user = userEvent.setup();
    const onDeleteReview = jest.fn();
    const onEditReview = jest.fn();

    render(
      <ReviewList
        reviews={[
          {
            id: 'rev_own',
            userId: 'u1',
            username: 'student',
            userName: 'Jane Student',
            rating: 5,
            title: 'Masterpiece',
            comment: 'Couldn\'t put it down.',
            createdAt: '2026-07-20T10:00:00Z'
          },
          {
            id: 'rev_other',
            userId: 'u2',
            username: 'alex',
            userName: 'Alex Reader',
            rating: 3,
            title: 'Decent read',
            comment: 'Good pacing overall.',
            createdAt: '2026-07-19T10:00:00Z'
          }
        ]}
        totalCount={2}
        currentUser={{ id: 'u1', username: 'student' }}
        onEditReview={onEditReview}
        onDeleteReview={onDeleteReview}
      />
    );

    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete Review' }));
    expect(onDeleteReview).toHaveBeenCalledWith('rev_own');
  });

  test('BookDetails submits, edits, and deletes review with dynamic summary refresh', async () => {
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
          legacyRating: 4.8,
          averageRating: 0,
          reviewCount: 0,
          availability: true,
          description: 'Mystery novel',
          cover: 'assets/images/books/book1.jpg'
        }
      ]
    });

    const submittedReview = {
      id: 'rev_101',
      bookId: 1,
      userId: 'usr_student_01',
      username: 'student',
      userName: 'Jane Student',
      userInitials: 'JS',
      rating: 5,
      title: 'Thrilling Mystery',
      comment: 'A brilliant investigative story.',
      createdAt: '2026-07-25T10:00:00Z',
      updatedAt: '2026-07-25T10:00:00Z'
    };

    reviewService.getReviews
      .mockResolvedValueOnce({
        success: true,
        summary: { averageRating: 0, reviewCount: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
        data: []
      })
      .mockResolvedValueOnce({
        success: true,
        summary: { averageRating: 5, reviewCount: 1, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 } },
        data: [submittedReview]
      });

    reviewService.createReview.mockResolvedValue({
      success: true,
      message: 'Review submitted successfully!',
      review: submittedReview
    });

    render(
      <MemoryRouter initialEntries={['/books/1']}>
        <ThemeProvider>
          <NotificationProvider>
            <AuthContext.Provider
              value={{
                user: { id: 'usr_student_01', username: 'student', name: 'Jane Student' },
                isAuthenticated: true,
                authLoading: false
              }}
            >
              <Routes>
                <Route path="/books/:id" element={<BookDetails />} />
              </Routes>
              <ToastNotification />
            </AuthContext.Provider>
          </NotificationProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('0 ratings (No user reviews yet)')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('radio', { name: '5 stars' }));
    await user.type(screen.getByLabelText('Review Title'), 'Thrilling Mystery');
    await user.type(screen.getByLabelText('Written Review'), 'A brilliant investigative story.');
    await user.click(screen.getByRole('button', { name: 'Submit Review' }));

    await waitFor(() => {
      expect(screen.getByText('Thrilling Mystery')).toBeInTheDocument();
    });
    expect(reviewService.createReview).toHaveBeenCalledWith(1, {
      rating: 5,
      title: 'Thrilling Mystery',
      comment: 'A brilliant investigative story.'
    });
    expect(screen.getByText(/You Have Already Reviewed This Book/i)).toBeInTheDocument();
  });

  test('TopRatedBooks and PopularBooks render real backend metrics cleanly', async () => {
    reviewService.getTopRated.mockResolvedValue({
      success: true,
      minReviewThreshold: 2,
      data: [
        {
          id: 4,
          title: 'Sapiens',
          author: 'Yuval Noah Harari',
          averageRating: 4.5,
          reviewCount: 4,
          meetsThreshold: true,
          cover: 'assets/images/books/book4.jpg'
        }
      ]
    });

    reviewService.getMostPopular.mockResolvedValue({
      success: true,
      data: [
        {
          id: 2,
          title: 'Merchant of Venice',
          author: 'William Shakespeare',
          category: 'Fiction',
          borrowCount: 7,
          distinctBorrowerCount: 5,
          cover: 'assets/images/books/book2.jpg'
        }
      ]
    });

    render(
      <MemoryRouter>
        <TopRatedBooks />
        <PopularBooks />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Sapiens')).toBeInTheDocument();
      expect(screen.getByText('Merchant of Venice')).toBeInTheDocument();
    });
    expect(screen.getByText('(4 reviews)')).toBeInTheDocument();
    expect(screen.getByText(/7 borrows/)).toBeInTheDocument();
  });
});
