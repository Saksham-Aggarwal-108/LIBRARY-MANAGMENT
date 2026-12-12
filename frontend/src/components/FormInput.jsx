import { useState } from 'react';

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export function FormInput({
  id,
  name = id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  autoComplete = '',
  readOnly = false,
  error = '',
  touched = false,
  rows = 5,
  inputRef = null,
  showPasswordToggle = false,
  icon = null,
  maxLength = undefined
}) {
  const [showPwd, setShowPwd] = useState(false);

  const effectiveType = type === 'password' && showPasswordToggle && showPwd ? 'text' : type;
  const statusClass = error ? 'error' : touched ? 'success' : '';

  const controlProps = {
    id,
    name,
    ref: inputRef,
    className: `form-control ${statusClass}`.trim(),
    value,
    onChange,
    placeholder,
    autoComplete: autoComplete || undefined,
    readOnly,
    maxLength,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? `${id}-error` : undefined,
    style: readOnly ? { opacity: 0.7, cursor: 'not-allowed' } : undefined
  };

  return (
    <div className="form-group">
      {label && <label htmlFor={id}>{label}</label>}

      {type === 'textarea' ? (
        <textarea rows={rows} {...controlProps} />
      ) : (
        <div className={`auth-input-wrap ${icon ? 'auth-input-wrap--has-icon' : ''}`.trim()}>
          {icon && (
            <span className="auth-input-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          {type === 'password' && showPasswordToggle ? (
            <div className="password-input-wrap">
              <input type={effectiveType} {...controlProps} />
              <button
                type="button"
                className="password-toggle-btn"
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                aria-pressed={showPwd}
                onClick={() => setShowPwd((prev) => !prev)}
              >
                {showPwd ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          ) : (
            <input type={effectiveType} {...controlProps} />
          )}
        </div>
      )}

      {error && (
        <div id={`${id}-error`} className="error-msg" style={{ display: 'block' }} role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
