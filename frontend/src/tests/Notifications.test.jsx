import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';
import { NotificationBell } from '../components/notifications/NotificationBell';
import { Notifications } from '../pages/Notifications';
import { notificationService } from '../services/notificationService';

jest.mock('../services/notificationService', () => ({
  notificationService: {
    getNotifications: jest.fn(),
    getUnreadCount: jest.fn(),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
    deleteNotification: jest.fn(),
    clearAll: jest.fn()
  }
}));

const MOCK_NOTIFICATIONS = [
  {
    id: 'ntf_1',
    userId: 'u1',
    title: 'Upcoming Return Reminder',
    message: '"Clean Code" is due tomorrow.',
    type: 'RETURN_REMINDER',
    bookId: 13,
    actionUrl: '/dashboard/issued',
    createdAt: '2026-12-10T09:00:00Z',
    isRead: false,
    resolved: false
  },
  {
    id: 'ntf_2',
    userId: 'u1',
    title: 'New Book Added to Catalog',
    message: '"Refactoring" by Martin Fowler is now available.',
    type: 'NEW_BOOK',
    bookId: 19,
    coverImage: '/assets/images/books/book8.jpg',
    actionUrl: '/books/19',
    createdAt: '2026-12-10T08:00:00Z',
    isRead: true,
    resolved: false
  }
];

function renderWithProviders(ui, { isAuthenticated = true, initialEntries = ['/'] } = {}) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthContext.Provider
        value={{
          user: isAuthenticated ? { id: 'u1', username: 'student', name: 'Jane Student' } : null,
          isAuthenticated,
          authLoading: false
        }}
      >
        <NotificationProvider>{ui}</NotificationProvider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe('Smart Notification System UI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.setItem('bn_session_token', 'tok_notif_test');
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  test('NotificationBell stays hidden for guests and opens panel with unread count & filters when signed in', async () => {
    const user = userEvent.setup();
    const guest = renderWithProviders(<NotificationBell />, { isAuthenticated: false });
    expect(screen.queryByRole('button', { name: /Notifications/i })).not.toBeInTheDocument();
    guest.unmount();

    notificationService.getNotifications.mockResolvedValue({
      success: true,
      unreadCount: 1,
      data: MOCK_NOTIFICATIONS
    });
    notificationService.markAsRead.mockResolvedValue({ success: true, unreadCount: 0 });
    notificationService.markAllAsRead.mockResolvedValue({ success: true, unreadCount: 0 });

    renderWithProviders(
      <Routes>
        <Route path="/" element={<NotificationBell />} />
        <Route path="/books/:id" element={<div>Navigated To Book 19</div>} />
      </Routes>
    );

    const badge = await screen.findByText('1');
    expect(badge).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Notifications/i }));
    expect(screen.getByText('Upcoming Return Reminder')).toBeInTheDocument();
    expect(screen.getByText('New Book Added to Catalog')).toBeInTheDocument();

    // Filter by New Books
    await user.click(screen.getByRole('tab', { name: 'New Books' }));
    expect(screen.queryByText('Upcoming Return Reminder')).not.toBeInTheDocument();
    expect(screen.getByText('New Book Added to Catalog')).toBeInTheDocument();

    // Clicking notification navigates to actionUrl
    await user.click(screen.getByText('New Book Added to Catalog'));
    expect(await screen.findByText('Navigated To Book 19')).toBeInTheDocument();
  });

  test('Notifications page handles mark all read, delete single item, and clear all empty state', async () => {
    const user = userEvent.setup();
    notificationService.getNotifications.mockResolvedValue({
      success: true,
      unreadCount: 1,
      data: MOCK_NOTIFICATIONS
    });
    notificationService.markAllAsRead.mockResolvedValue({ success: true, unreadCount: 0 });
    notificationService.deleteNotification.mockResolvedValue({ success: true, unreadCount: 0 });
    notificationService.clearAll.mockResolvedValue({ success: true, unreadCount: 0 });

    renderWithProviders(<Notifications />, { initialEntries: ['/notifications'] });

    expect(await screen.findByText('Upcoming Return Reminder')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Mark all read/i }));
    await waitFor(() => {
      expect(notificationService.markAllAsRead).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText('All read')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete "New Book Added to Catalog"' }));
    await waitFor(() => {
      expect(notificationService.deleteNotification).toHaveBeenCalledWith('ntf_2');
    });
    expect(screen.queryByText('New Book Added to Catalog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Clear all/i }));
    await waitFor(() => {
      expect(notificationService.clearAll).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText(/No library notifications right now/i)).toBeInTheDocument();
  });
});
