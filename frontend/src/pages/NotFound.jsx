import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';

export function NotFound() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    document.title = '404 - Page Not Found | BookNest Library Management System';
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/books?search=${encodeURIComponent(trimmed)}` : '/books');
  };

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: '404 Not Found' }]} />

      <main id="main-content" className="section">
        <div className="container">
          <div className="error-404-wrap anim-slide-up">
            <div className="error-404-code" aria-hidden="true">
              404
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-sm)' }}>Shelf Not Found</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--spacing-lg)' }}>
              The page or library resource you requested could not be located. Try searching our
              catalog or returning to a main section below.
            </p>

            <form
              className="hero-search"
              onSubmit={handleSearch}
              style={{
                marginBottom: 'var(--spacing-xl)',
                border: '1px solid var(--border-color)'
              }}
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search books by title, author, or ISBN..."
                aria-label="Search catalog"
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>

            <div className="cta-btns">
              <Link to="/" className="btn btn-primary">
                Return Home
              </Link>
              <Link to="/books" className="btn btn-secondary">
                Browse Catalog
              </Link>
              <Link to="/dashboard" className="btn btn-secondary">
                Member Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export const NotFoundPage = NotFound;
export default NotFound;
