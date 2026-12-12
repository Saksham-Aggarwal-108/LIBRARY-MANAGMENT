import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthContext } from '../context/AuthContext';
import { ToastNotification } from '../components/ToastNotification';
import { LoginForm } from '../components/LoginForm';
import { RegistrationForm } from '../components/RegistrationForm';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AppRoutes } from '../routes/AppRoutes';

function renderWithAuth(ui, { initialEntries = ['/'], authValue = {} } = {}) {
  const ctx = {
    user: null,
    isAuthenticated: false,
    authLoading: false,
    login: jest.fn(),
    register: jest.fn(),
    ...authValue
  };

  return {
    ...render(
      <MemoryRouter initialEntries={initialEntries}>
        <ThemeProvider>
          <ToastProvider>
            <AuthContext.Provider value={ctx}>
              {ui}
              <ToastNotification />
            </AuthContext.Provider>
          </ToastProvider>
        </ThemeProvider>
      </MemoryRouter>
    ),
    authCtx: ctx
  };
}

describe('Login, Registration Validation, and Protected Routes', () => {
  test('LoginForm validates blank inputs, toggles password visibility, and calls login on submit', async () => {
    const user = userEvent.setup();
    const loginMock = jest.fn().mockResolvedValue({ success: true, message: 'Welcome back!' });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/dashboard" element={<div>Dashboard Page</div>} />
      </Routes>,
      { initialEntries: ['/login'], authValue: { login: loginMock } }
    );

    await user.click(screen.getByRole('button', { name: 'Login' }));
    expect(screen.getByText('Email or username is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();

    const pwdInput = screen.getByLabelText('Password');
    expect(pwdInput).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pwdInput).toHaveAttribute('type', 'text');

    await user.type(screen.getByLabelText('Email or Username'), 'student');
    await user.type(pwdInput, 'student123');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(loginMock).toHaveBeenCalledWith({
      username: 'student',
      password: 'student123',
      remember: false
    });
    expect(await screen.findByText('Dashboard Page')).toBeInTheDocument();
  });

  test('RegistrationForm validates fields, password match, and strength meter', async () => {
    const user = userEvent.setup();
    const registerMock = jest.fn().mockResolvedValue({ success: true, message: 'Registered!' });

    renderWithAuth(
      <Routes>
        <Route path="/register" element={<RegistrationForm />} />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>,
      { initialEntries: ['/register'], authValue: { register: registerMock } }
    );

    await user.type(screen.getByLabelText('Full Name'), 'Alice Reader');
    await user.type(screen.getByLabelText('Username'), 'al'); // too short
    expect(screen.getByText('Username must be at least 4 characters long.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Username'), 'ice99');
    await user.type(screen.getByLabelText('Email Address'), 'alice@example.com');
    await user.type(screen.getByLabelText('Password'), 'StrongPass#2026');
    expect(screen.getByText('Strong Password')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Confirm Password'), 'Mismatch123');
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Confirm Password'));
    await user.type(screen.getByLabelText('Confirm Password'), 'StrongPass#2026');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByText('Please agree to the Terms and Conditions.')).toBeInTheDocument();

    await user.click(screen.getByLabelText(/I agree to the/i));
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(registerMock).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Login Page')).toBeInTheDocument();
  });

  test('ProtectedRoute redirects unauthenticated users to /login and renders children when authenticated', () => {
    renderWithAuth(
      <Routes>
        <Route path="/login" element={<div>Login Gate</div>} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div>Secret Dashboard</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: ['/dashboard'], authValue: { isAuthenticated: false } }
    );
    expect(screen.getByText('Login Gate')).toBeInTheDocument();

    renderWithAuth(
      <Routes>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div>Secret Dashboard</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      {
        initialEntries: ['/dashboard'],
        authValue: { isAuthenticated: true, user: { id: 'u1', username: 'student' } }
      }
    );
    expect(screen.getByText('Secret Dashboard')).toBeInTheDocument();
  });

  test('AppRoutes renders Home at / and redirects /profile through ProtectedRoute to /login when unauthenticated', async () => {
    const first = renderWithAuth(<AppRoutes />, {
      initialEntries: ['/profile'],
      authValue: { isAuthenticated: false, authLoading: false, loggingOut: false }
    });
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    first.unmount();

    const second = renderWithAuth(<AppRoutes />, {
      initialEntries: ['/unknown-route-404'],
      authValue: { isAuthenticated: false, authLoading: false }
    });
    expect(await screen.findByRole('heading', { name: 'Shelf Not Found' })).toBeInTheDocument();
    second.unmount();

    renderWithAuth(<AppRoutes />, {
      initialEntries: ['/'],
      authValue: { isAuthenticated: false, authLoading: false }
    });
    expect(
      await screen.findByRole('heading', { name: /Discover Your Next Favourite Book/i })
    ).toBeInTheDocument();
  });
});
