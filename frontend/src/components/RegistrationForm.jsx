import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { FormInput } from './FormInput';
import { Modal } from './Modal';
import { isRequired, isValidEmail, evaluatePasswordStrength } from '../utils/validation';

const INITIAL_VALUES = {
  name: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  terms: false
};

function UserIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function AtIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
    </svg>
  );
}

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

function ShieldIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function RegistrationForm() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const strengthInfo = useMemo(() => evaluatePasswordStrength(values.password), [values.password]);

  const validateField = (field, val, allVals) => {
    if (field === 'name') return !isRequired(val) ? 'Full name cannot be blank.' : '';
    if (field === 'username') {
      if (!isRequired(val)) return 'Username cannot be blank.';
      return val.trim().length < 4 ? 'Username must be at least 4 characters long.' : '';
    }
    if (field === 'email') {
      if (!isRequired(val)) return 'Email cannot be blank.';
      return !isValidEmail(val.trim()) ? 'Please enter a valid email address.' : '';
    }
    if (field === 'password') {
      if (!isRequired(val)) return 'Password cannot be empty.';
      return String(val).length < 6 ? 'Password must be at least 6 characters.' : '';
    }
    if (field === 'confirmPassword') {
      if (!isRequired(val)) return 'Please confirm your password.';
      return val !== allVals.password ? 'Passwords do not match.' : '';
    }
    if (field === 'terms') {
      return val ? '' : 'Please agree to the Terms and Conditions.';
    }
    return '';
  };

  const handleChange = (field) => (e) => {
    const val = field === 'terms' ? e.target.checked : e.target.value;
    const nextValues = { ...values, [field]: val };
    setValues(nextValues);
    setTouched((prev) => ({ ...prev, [field]: true }));

    const nextErrors = {
      ...errors,
      [field]: validateField(field, val, nextValues)
    };
    if (field === 'password' && touched.confirmPassword) {
      nextErrors.confirmPassword = validateField(
        'confirmPassword',
        nextValues.confirmPassword,
        nextValues
      );
    }
    setErrors(nextErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: validateField('name', values.name, values),
      username: validateField('username', values.username, values),
      email: validateField('email', values.email, values),
      password: validateField('password', values.password, values),
      confirmPassword: validateField('confirmPassword', values.confirmPassword, values),
      terms: validateField('terms', values.terms, values)
    };
    setErrors(nextErrors);
    setTouched({
      name: true,
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
      terms: true
    });

    if (Object.values(nextErrors).some(Boolean)) {
      showToast('Please resolve the errors highlighted on the form.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name: values.name.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password
      });
      showToast(res.message || 'Registration successful! Redirecting to login...', 'success');
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
      navigate('/login', { replace: true });
    } catch (err) {
      if (err.message && err.message.includes('Username')) {
        setErrors((p) => ({ ...p, username: err.message }));
      } else if (err.message && err.message.includes('Email')) {
        setErrors((p) => ({ ...p, email: err.message }));
      }
      showToast(err.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="auth-form-header">
        <h1>Create Your Account.</h1>
        <p>Start your reading journey with us.</p>
      </div>

      <form id="register-form" noValidate onSubmit={handleSubmit}>
        <div className="auth-two-col">
          <FormInput
            id="reg-name"
            label="Full Name"
            value={values.name}
            onChange={handleChange('name')}
            placeholder="John Doe"
            autoComplete="name"
            icon={<UserIcon />}
            error={errors.name}
            touched={touched.name}
          />

          <FormInput
            id="reg-username"
            label="Username"
            value={values.username}
            onChange={handleChange('username')}
            placeholder="johndoe1"
            autoComplete="username"
            icon={<AtIcon />}
            error={errors.username}
            touched={touched.username}
          />
        </div>

        <FormInput
          id="reg-email"
          label="Email Address"
          type="email"
          value={values.email}
          onChange={handleChange('email')}
          placeholder="johndoe@email.com"
          autoComplete="email"
          icon={<MailIcon />}
          error={errors.email}
          touched={touched.email}
        />

        <div className="form-group">
          <FormInput
            id="reg-password"
            label="Password"
            type="password"
            value={values.password}
            onChange={handleChange('password')}
            placeholder="At least 6 characters"
            autoComplete="new-password"
            icon={<LockIcon />}
            showPasswordToggle
            error={errors.password}
            touched={touched.password}
          />
          <div className="strength-indicator">
            <div
              className="strength-bar"
              style={{
                width: strengthInfo.width,
                backgroundColor: strengthInfo.color
              }}
            />
          </div>
          <div className="strength-text" style={{ color: strengthInfo.color }}>
            {strengthInfo.text}
          </div>
        </div>

        <FormInput
          id="reg-confirm-password"
          label="Confirm Password"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange('confirmPassword')}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          icon={<ShieldIcon />}
          showPasswordToggle
          error={errors.confirmPassword}
          touched={touched.confirmPassword}
        />

        <div className="auth-terms-box">
          <label className="auth-checkbox-label">
            <input
              type="checkbox"
              id="reg-terms"
              checked={values.terms}
              onChange={handleChange('terms')}
            />
            <span>
              I agree to the{' '}
              <a
                href="#terms-of-use"
                className="auth-inline-link"
                onClick={(e) => {
                  e.preventDefault();
                  setTermsOpen(true);
                }}
              >
                Terms and Conditions
              </a>{' '}
              and library borrowing policies.
            </span>
          </label>
          {errors.terms && (
            <div id="reg-terms-error" className="error-msg" style={{ display: 'block' }} role="alert">
              {errors.terms}
            </div>
          )}
        </div>

        <button
          type="submit"
          className={`btn btn-primary auth-submit-btn ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          Create Account
        </button>
      </form>

      <div className="auth-divider">OR</div>

      <p className="auth-switch-prompt">
        Already have an account? <Link to="/login">Sign in.</Link>
      </p>

      <div className="auth-panel-copyright">
        &copy; {new Date().getFullYear()} BookNest Smart Library Platform.
      </div>

      <Modal
        isOpen={termsOpen}
        onClose={() => setTermsOpen(false)}
        id="terms-modal"
        title="BookNest Terms & Borrowing Policy"
        closeButtonId="terms-modal-close"
      >
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '10px' }}>
          By creating a BookNest account, members agree to standard 14-day physical loan periods and
          timely pickup of reserved books within 48 hours at the circulation desk.
        </p>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
          Member credentials are hashed using salted cryptographic keys and never shared with third
          parties.
        </p>
      </Modal>
    </>
  );
}
