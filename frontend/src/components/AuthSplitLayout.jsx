import { Link } from 'react-router-dom';
import { BRAND_ASSETS } from '../assets/assetConfig';

export function AuthSplitLayout({
  variant = 'login',
  badgeText,
  heading,
  description,
  highlights = [],
  footerStatLabel,
  footerStatValue,
  children
}) {
  const isRegister = variant === 'register';

  return (
    <div className="auth-split-page">
      <div className="container">
        <div className="auth-split-shell anim-slide-up">
          <aside
            className={`auth-brand-panel ${isRegister ? 'auth-brand-panel--register' : 'auth-brand-panel--login'}`}
            aria-label="BookNest membership benefits"
          >
            <div className="auth-brand-top">
              <Link to="/" className="auth-brand-logo">
                <img src={BRAND_ASSETS.logo} alt="BookNest Logo" />
                <span className="auth-brand-logo-text">
                  Book<span>Nest</span>
                </span>
              </Link>
              <span className={`auth-brand-pill ${isRegister ? 'auth-brand-pill--emerald' : ''}`}>
                {badgeText}
              </span>
            </div>

            <div className="auth-brand-body">
              <h2 className="auth-brand-heading">{heading}</h2>
              <p className="auth-brand-desc">{description}</p>

              <ul className="auth-highlights">
                {highlights.map((item) => (
                  <li key={item.text} className="auth-highlight-item">
                    <span className="auth-highlight-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="auth-brand-footer-card">
              <span>{footerStatLabel}</span>
              <strong>{footerStatValue}</strong>
            </div>
          </aside>

          <section className="auth-form-panel">
            <div className="auth-form-inner">{children}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
