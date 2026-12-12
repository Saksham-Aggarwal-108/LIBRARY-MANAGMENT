import { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { BRAND_ASSETS } from '../assets/assetConfig';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './notifications/NotificationBell';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/books', label: 'Books' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' }
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/' || location.pathname === '/index.html';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [menuOpen]);

  const handleLogout = useCallback(
    async (e) => {
      e.preventDefault();
      setMenuOpen(false);
      navigate('/', { replace: true });
      await logout();
      showToast('You have been logged out securely.', 'success');
    },
    [logout, showToast, navigate]
  );

  const headerClass = [isHome ? 'home-header' : '', scrolled ? 'scrolled' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <header className={headerClass}>
      <div className="container navbar-container">
        <Link to="/" className="logo-link">
          <img src={BRAND_ASSETS.logo} alt="BookNest Logo" className="logo-img" />
          <span className="logo-text">
            Book<span>Nest</span>
          </span>
        </Link>

        <button
          type="button"
          className={`nav-toggle ${menuOpen ? 'active' : ''}`}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`nav-menu ${menuOpen ? 'active' : ''}`} aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}

          {!isAuthenticated ? (
            <span className="nav-auth-btns guest-only">
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `btn btn-primary btn-sm ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                Register
              </NavLink>
            </span>
          ) : (
            <span className="nav-auth-btns user-only">
              <span
                id="user-welcome-text"
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  marginRight: '10px'
                }}
              >
                Welcome, {user?.name || user?.username}
              </span>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                style={{ marginRight: '10px' }}
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </NavLink>
              <button
                type="button"
                id="logout-btn"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </span>
          )}

          <NotificationBell onNavigateMobileClose={() => setMenuOpen(false)} />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
