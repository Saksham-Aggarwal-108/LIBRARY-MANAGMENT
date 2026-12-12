import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { KairaChatbot } from '../components/KiaraChatbot';
import { chatbotService } from '../services/libraryService';

jest.mock('../services/libraryService', () => ({
  chatbotService: {
    sendMessage: jest.fn(),
    clearConversation: jest.fn().mockResolvedValue({ success: true })
  }
}));

describe('KairaChatbot Interface', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  test('opens chat window, sends message, renders recommended book card, and handles retry on API error', async () => {
    const user = userEvent.setup();
    chatbotService.sendMessage
      .mockResolvedValueOnce({
        success: true,
        conversationId: 'conv_1',
        reply: 'Here are programming books!',
        books: [
          {
            id: 13,
            title: 'Clean Code',
            author: 'Robert C. Martin',
            rating: 4.8,
            availability: true,
            cover: 'assets/images/books/book1.jpg'
          }
        ],
        suggestions: ['📚 Available Books']
      })
      .mockRejectedValueOnce(new Error('Connection timeout'));

    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ user: null, isAuthenticated: false, authLoading: false }}>
          <KairaChatbot />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /Open BookNest AI Assistant/i }));
    expect(screen.getByText('Your Smart Library Companion')).toBeInTheDocument();
    expect(screen.getByText(/Welcome to BookNest/i)).toBeInTheDocument();

    const input = screen.getByLabelText('Chat with Kiara');
    await user.type(input, 'Suggest programming books{enter}');

    await waitFor(() => {
      expect(screen.getByText('Clean Code')).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Clean Code' })).toHaveAttribute('href', '/books/13');

    // Error state with retry button
    await user.type(input, 'Fail test{enter}');
    await waitFor(() => {
      expect(screen.getByText(/Connection Alert/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Retry Sending/i })).toBeInTheDocument();
  });
});
