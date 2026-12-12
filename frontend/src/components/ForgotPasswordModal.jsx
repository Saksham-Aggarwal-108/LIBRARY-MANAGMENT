import { useState } from 'react';
import { Modal } from './Modal';
import { FormInput } from './FormInput';
import { authService } from '../services/authService';
import { useToast } from '../hooks/useToast';

export function ForgotPasswordModal({ isOpen, onClose }) {
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [identifierError, setIdentifierError] = useState('');

  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step2Errors, setStep2Errors] = useState({});
  const [busy, setBusy] = useState(false);

  const handleClose = () => {
    setStep(1);
    setIdentifier('');
    setIdentifierError('');
    setVerifiedEmail('');
    setDemoCode('');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setStep2Errors({});
    setBusy(false);
    onClose?.();
  };

  const handleStep1 = async () => {
    const trimmed = identifier.trim();
    if (!trimmed) {
      setIdentifierError('Please enter username or email.');
      return;
    }

    setBusy(true);
    setIdentifierError('');
    try {
      const res = await authService.forgotPassword(trimmed);
      setVerifiedEmail(res.email);
      setDemoCode(res.verificationCode);
      setCode(res.verificationCode);
      setStep(2);
    } catch (err) {
      setIdentifierError(err.message || 'Account not found.');
      showToast(err.message || 'Error initiating password reset.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleStep2 = async () => {
    const nextErrors = {};
    if (!code.trim()) nextErrors.code = 'Verification code is required.';
    if (!newPassword || newPassword.length < 6) {
      nextErrors.newPassword = 'Password must be at least 6 characters.';
    }
    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setStep2Errors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const res = await authService.resetPassword({
        email: verifiedEmail,
        code: code.trim(),
        newPassword
      });
      showToast(res.message || 'Password reset successful! Please log in.', 'success');
      handleClose();
    } catch (err) {
      setStep2Errors({ code: err.message || 'Failed to reset password.' });
      showToast(err.message || 'Failed to reset password.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      id="forgot-password-modal"
      title="Reset Your Password"
      closeButtonId="fp-close-btn"
    >
      {step === 1 ? (
        <div id="fp-step-1">
          <p style={{ marginBottom: '15px', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Enter your registered username or email address. We will generate a verification code to
            authenticate your identity.
          </p>
          <FormInput
            id="fp-identifier"
            label="Username or Email"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              setIdentifierError('');
            }}
            placeholder="e.g. student or student@library.com"
            error={identifierError}
          />
          <button
            type="button"
            className={`btn btn-primary ${busy ? 'btn-loading' : ''}`}
            id="fp-submit-step1"
            style={{ width: '100%', marginTop: '10px' }}
            disabled={busy}
            onClick={handleStep1}
          >
            Send Reset Code
          </button>
        </div>
      ) : (
        <div id="fp-step-2">
          <div
            id="fp-demo-notice"
            style={{
              background: 'var(--accent-light)',
              padding: '10px 14px',
              borderRadius: '6px',
              fontSize: '0.85rem',
              color: 'var(--accent-hover)',
              marginBottom: '15px',
              borderLeft: '3px solid var(--accent-color)'
            }}
          >
            🔑 <strong>Verification Code:</strong> <code>{demoCode}</code>
            <br />
            <span style={{ fontSize: '0.8rem' }}>(Simulated delivery for {verifiedEmail})</span>
          </div>

          <FormInput
            id="fp-code"
            label="6-Digit Verification Code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setStep2Errors((p) => ({ ...p, code: '' }));
            }}
            placeholder="Enter 6-digit code"
            error={step2Errors.code}
          />

          <FormInput
            id="fp-new-password"
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setStep2Errors((p) => ({ ...p, newPassword: '' }));
            }}
            placeholder="At least 6 characters"
            showPasswordToggle
            error={step2Errors.newPassword}
          />

          <FormInput
            id="fp-confirm-password"
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setStep2Errors((p) => ({ ...p, confirmPassword: '' }));
            }}
            placeholder="Confirm new password"
            showPasswordToggle
            error={step2Errors.confirmPassword}
          />

          <button
            type="button"
            className={`btn btn-primary ${busy ? 'btn-loading' : ''}`}
            id="fp-submit-step2"
            style={{ width: '100%', marginTop: '10px' }}
            disabled={busy}
            onClick={handleStep2}
          >
            Set New Password
          </button>
        </div>
      )}
    </Modal>
  );
}
