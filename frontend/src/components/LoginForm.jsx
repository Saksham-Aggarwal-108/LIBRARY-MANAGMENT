import { useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { FormInput } from './FormInput';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { isRequired } from '../utils/validation';
import { sanitizeRedirectPath } from '../utils/routing';

function MailIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function LoginForm() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const usernameRef = useRef(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleUsernameChange = (e) => {
    const val = e.target.value;
    setUsername(val);
    setTouched((p) => ({ ...p, username: true }));
    setErrors((p) => ({
      ...p,
      username: !isRequired(val) ? 'Email or username is required.' : ''
    }));
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    setTouched((p) => ({ ...p, password: true }));
    setErrors((p) => ({
      ...p,
      password: !isRequired(val) ? 'Password is required.' : ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      username: !isRequired(username) ? 'Email or username is required.' : '',
      password: !isRequired(password) ? 'Password is required.' : ''
    };
    setErrors(nextErrors);
    setTouched({ username: true, password: true });

    if (nextErrors.username || nextErrors.password) {
      showToast('Please provide both email/username and password.', 'error');
      if (nextErrors.username && usernameRef.current) usernameRef.current.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await login({
        username: username.trim(),
        password,
        remember
      });
      showToast(response.message || 'Login successful!', 'success');
      const destination = sanitizeRedirectPath(searchParams.get('redirect'), '/dashboard');
      navigate(destination, { replace: true });
    } catch (err) {
      setErrors({ username: 'Invalid credentials.', password: 'Invalid credentials.' });
      showToast(err.message || 'Login failed. Please verify your credentials.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="auth-form-header">
        <h1>Welcome back</h1>
        <p>Sign in to continue your reading journey.</p>
      </div>

      <form id="login-form" noValidate onSubmit={handleSubmit}>
        <FormInput
          id="login-username"
          label="Email or Username"
          value={username}
          onChange={handleUsernameChange}
          placeholder="student@library.com or username"
          autoComplete="username"
          inputRef={usernameRef}
          icon={<MailIcon />}
          error={errors.username}
          touched={touched.username}
        />

        <FormInput
          id="login-password"
          label="Password"
          type="password"
          value={password}
          onChange={handlePasswordChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          icon={<LockIcon />}
          showPasswordToggle
          error={errors.password}
          touched={touched.password}
        />

        <div className="auth-options-row">
          <label className="auth-checkbox-label">
            <input
              type="checkbox"
              id="login-remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Remember Me</span>
          </label>
          <a
            href="#forgot-password"
            id="forgot-password-link"
            className="auth-inline-link"
            onClick={(e) => {
              e.preventDefault();
              setForgotOpen(true);
            }}
          >
            Forgot Password?
          </a>
        </div>

        <button
          type="submit"
          className={`btn btn-primary auth-submit-btn ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          Login
        </button>
      </form>

      <div className="auth-divider">OR</div>

      <p className="auth-switch-prompt">
        New to BookNest? <Link to="/register">Create an account.</Link>
      </p>

      <div className="auth-panel-copyright">
        &copy; {new Date().getFullYear()} BookNest Smart Library Platform.
      </div>

      <ForgotPasswordModal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} />
    </>
  );
}
