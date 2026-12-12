import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { Modal } from './Modal';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/books', label: 'Browse Books' },
  { to: '/gallery', label: 'Gallery Spaces' },
  { to: '/contact', label: 'Contact Support' }
];

const WORKING_HOURS = [
  'Mon - Fri: 8:00 AM - 8:00 PM',
  'Saturday: 9:00 AM - 5:00 PM',
  'Sunday: Closed'
];

export function Footer() {
  const { showToast } = useToast();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const handleSocialClick = (e, platform) => {
    e.preventDefault();
    showToast(`Visiting BookNest official ${platform} community.`, 'info');
  };

  return (
    <>
      <footer>
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col-brand">
              <div className="footer-logo">
                Book<span>Nest</span>
              </div>
              <p className="footer-desc">
                A state-of-the-art educational sanctuary offering access to thousands of books,
                research papers, and study resources.
              </p>
              <div className="footer-socials">
                <a
                  href="#twitter"
                  className="footer-social-link"
                  aria-label="Twitter"
                  onClick={(e) => handleSocialClick(e, 'Twitter')}
                >
                  𝕏
                </a>
                <a
                  href="#facebook"
                  className="footer-social-link"
                  aria-label="Facebook"
                  onClick={(e) => handleSocialClick(e, 'Facebook')}
                >
                  f
                </a>
                <a
                  href="#linkedin"
                  className="footer-social-link"
                  aria-label="LinkedIn"
                  onClick={(e) => handleSocialClick(e, 'LinkedIn')}
                >
                  in
                </a>
              </div>
            </div>

            <div className="footer-col-links">
              <h4 className="footer-title">Quick Links</h4>
              <ul className="footer-links">
                {QUICK_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col-hours">
              <h4 className="footer-title">Working Hours</h4>
              <ul className="footer-links" style={{ color: 'rgba(248,250,252,0.65)', fontSize: '0.9rem' }}>
                {WORKING_HOURS.map((hour) => (
                  <li key={hour} style={{ marginBottom: '8px' }}>
                    {hour}
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col-contact">
              <h4 className="footer-title">Contact Info</h4>
              <ul className="footer-contact">
                <li>
                  <span className="footer-contact-icon">📍</span>Central library Chitkara
                </li>
                <li>
                  <span className="footer-contact-icon">📞</span>9876543214
                </li>
                <li>
                  <span className="footer-contact-icon">✉️</span> support@booknest.gmail.com
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2026 BookNest Library System. All Rights Reserved. Course Academic Project.</p>
            <a
              href="#privacy-policy"
              className="nav-link privacy-policy-link"
              style={{ fontSize: '0.85rem' }}
              onClick={(e) => {
                e.preventDefault();
                setPrivacyOpen(true);
              }}
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        id="privacy-policy-modal"
        title="BookNest Privacy Policy"
        closeButtonId="privacy-modal-close"
        footer={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            id="privacy-modal-ok"
            onClick={() => setPrivacyOpen(false)}
          >
            Got it
          </button>
        }
      >
        <p>
          <strong>Effective Date:</strong> October 2026
        </p>
        <p style={{ marginTop: '10px' }}>
          At <strong>BookNest Library Management System</strong>, your academic privacy and personal
          data integrity are our highest priorities.
        </p>
        <h4 style={{ margin: '15px 0 5px', color: 'var(--accent-color)' }}>1. Data We Collect</h4>
        <p>
          We only store information necessary for academic library operations: your name, library
          card ID, email address, password hash, and library borrowing records.
        </p>
        <h4 style={{ margin: '15px 0 5px', color: 'var(--accent-color)' }}>
          2. Security &amp; Passwords
        </h4>
        <p>
          All passwords are cryptographically salted and hashed. We never store plaintext passwords
          or share your reading records with third-party advertising services.
        </p>
        <h4 style={{ margin: '15px 0 5px', color: 'var(--accent-color)' }}>3. Account Rights</h4>
        <p>
          You can review, update, or modify your profile details and change your security credentials
          at any time from your member dashboard.
        </p>
      </Modal>
    </>
  );
}
