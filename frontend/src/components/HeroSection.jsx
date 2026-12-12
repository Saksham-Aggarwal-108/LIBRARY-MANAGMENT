import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND_ASSETS } from '../assets/assetConfig';

function BookOpenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
      navigate('/books');
      return;
    }
    navigate(`/books?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section className="hero-sec">
      <div className="container">
        <div className="hero-split-grid">
          <div className="hero-left-col anim-slide-up">
            <span className="hero-subtitle">Knowledge Awaits You</span>
            <h1 className="hero-title">
              Discover Your Next Favourite{' '}
              <span className="hero-title-highlight">Book</span>
            </h1>
            <p className="hero-desc">
              Explore thousands of books, manage your collection and embark on a new reading
              journey.
            </p>

            <div className="hero-cta-row">
              <Link to="/books" className="btn btn-primary hero-browse-btn">
                <BookOpenIcon />
                <span>Browse Collection</span>
              </Link>
              <Link to="/about" className="btn btn-secondary">
                Learn More
              </Link>
            </div>

            <form className="hero-search" onSubmit={handleSubmit}>
              <input
                ref={searchInputRef}
                type="text"
                name="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, author, or ISBN..."
                aria-label="Search catalog"
              />
              <button type="submit" className="btn btn-primary">
                Find Book
              </button>
            </form>

            <div className="hero-quick-stats">
              <div className="quick-stat-card">
                <h3>45k+</h3>
                <p>Digital &amp; Physical Books</p>
              </div>
              <div className="quick-stat-card">
                <h3>12k+</h3>
                <p>Active Students &amp; Readers</p>
              </div>
              <div className="quick-stat-card">
                <h3>150+</h3>
                <p>Daily Research Citations</p>
              </div>
            </div>
          </div>

          <div className="hero-visual-col anim-slide-up">
            <div className="hero-visual-frame">
              <img
                src={BRAND_ASSETS.heroCozyDesk}
                alt="Sunlit library desk with stacked classic hardcover books, coffee mug, and green plant"
                decoding="async"
              />
              <div className="hero-visual-caption">
                <span>BookNest Digital Sanctuary</span>
                <strong>45,000+ Curated Titles</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
