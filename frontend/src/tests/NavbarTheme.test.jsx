import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthContext } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';

function renderNavbar(authOverrides = {}) {
  const defaultAuth = {
    user: null,
    isAuthenticated: false,
    authLoading: false,
    logout: jest.fn(),
    ...authOverrides
  };

  return render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthContext.Provider value={defaultAuth}>
            <Navbar />
          </AuthContext.Provider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('Navbar and Theme Switching', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-mode');
  });

  test('renders guest navigation links when unauthenticated', () => {
    renderNavbar();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Books')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });

  test('renders authenticated welcome greeting, Dashboard, and Logout when logged in', () => {
    renderNavbar({
      isAuthenticated: true,
      user: { id: 'u1', name: 'Jane Student', username: 'student' }
    });
    expect(screen.getByText(/Welcome, Jane Student/i)).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Logout/i })).toBeInTheDocument();
    expect(screen.queryByText('Login')).not.toBeInTheDocument();
  });

  test('theme toggle switches light and dark mode on documentElement and localStorage', async () => {
    const user = userEvent.setup();
    renderNavbar();

    const toggleBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    expect(document.documentElement.classList.contains('dark-mode')).toBe(false);

    await user.click(toggleBtn);
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: /Switch to light mode/i }));
    expect(document.documentElement.classList.contains('dark-mode')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
