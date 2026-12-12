import { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { FeaturedBooks } from '../components/books/FeaturedBooks';
import { TopRatedBooks } from '../components/reviews/TopRatedBooks';
import { PopularBooks } from '../components/reviews/PopularBooks';
import { NewsletterForm } from '../components/NewsletterForm';
import { useBooks } from '../hooks/useBooks';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { facilityImages, DEFAULT_BOOK_IMAGE } from '../data/bookImages';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';

const FEATURED_CATEGORIES = [
  {
    category: 'Science',
    desc: 'Explore space physics, astrophysics, organic chemistry, molecular genetics, and quantum mechanics.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
        <path d="M6.13 21.66a9 9 0 0 1-1.45-8.39 9 9 0 0 1 12.98-5.32 9 9 0 0 1 1.45 8.39 9 9 0 0 1-12.98 5.32z" />
        <path d="M8 12a4 4 0 0 1 .65-2.22 4 4 0 0 1 5.7.32 4 4 0 0 1-.65 2.22 4 4 0 0 1-5.7-.32z" />
        <path d="M12 2v2" /><path d="M12 20v2" /><path d="M20 12h2" /><path d="M2 12h2" />
      </svg>
    )
  },
  {
    category: 'Technology',
    desc: 'Modern coding tutorials, software systems design guides, database tuning, and AI documentation.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" /><line x1="6" y1="18" x2="6.01" y2="18" />
        <line x1="20" y1="6" x2="20.01" y2="6" /><line x1="20" y1="18" x2="20.01" y2="18" />
      </svg>
    )
  },
  {
    category: 'Literature',
    desc: 'Classic prose, poetry archives, screenplays, dramatic theatre texts, and critical literary evaluations.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    )
  },
  {
    category: 'History',
    desc: 'Detailed historic logs, ancient archeological surveys, modern geopolitics, and global war summaries.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
      </svg>
    )
  },
  {
    category: 'Business',
    desc: 'Corporate strategies, financial accounting frameworks, microeconomics, and startup methodologies.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    )
  },
  {
    category: 'Novels',
    desc: 'Captivating fiction works, mystery thrillers, romance dramas, and imaginative high fantasy lore.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    )
  }
];

const FEATURES = [
  { icon: '📚', title: 'Large Collection', desc: 'Explore over 45,000 physical volumes and digital catalogs updated weekly across all scientific and artistic streams.' },
  { icon: '💻', title: 'Digital Resources', desc: '24/7 access to IEEE Xplore, JSTOR archives, research databases, and thousands of interactive PDF study resources.' },
  { icon: '🏛️', title: 'Comfortable Study Spaces', desc: 'Enjoy noise-controlled study cubicles, shared brainstorming hubs, whiteboards, and ergonomic lounge furniture.' },
  { icon: '🧑💼', title: 'Experienced Librarians', desc: 'Get cataloging support and academic reference assistance from our professional library research guides.' },
  { icon: '⚡', title: 'Fast Book Search', desc: 'Query titles in real-time, inspect virtual inventory, and locate exact coordinates on bookshelves immediately.' },
  { icon: '🌐', title: 'Online Services', desc: 'Reserve books, renew borrowings, request document deliveries, and review historical logs from your dashboard.' }
];

const ANNOUNCEMENTS = [
  {
    date: 'AUG 09, 2026',
    title: 'Database Maintenance & Server Upgrade',
    desc: 'Scheduled database indexing will take place on Sunday from 2:00 AM to 5:00 AM. Online catalog searches and student reservation dashboards will be temporarily offline during this period.'
  },
  {
    date: 'JUL 28, 2026',
    title: '500+ New Scientific & Tech Volumes Integrated',
    desc: 'We have added hundreds of new digital and physical acquisitions to the Science and Technology archives. Log in to explore fresh releases on molecular biology, neural architectures, and dynamic database tuning.'
  },
  {
    date: 'JUL 15, 2026',
    title: 'August Book Club Discussion Event',
    desc: "Join us in the Central Discussion Area on August 15th for an interactive discussion on Holly Jackson's highly-rated mystery novel 'Good Girls Guide To Murder'. Free coffee and cupcakes will be provided for members."
  }
];

const TESTIMONIALS = [
  {
    stars: '★★★★★',
    text: '"The reservation workflow is exceptionally fast. I check book availability during class and pick up my copies minutes later from the front desk."',
    initials: 'JD',
    name: 'John Doe',
    role: 'Undergraduate Student'
  },
  {
    stars: '★★★★★',
    text: '"An incredible collection. I discovered rare astrophysics journals and the latest UI design publications that I couldn\'t find anywhere else."',
    initials: 'SA',
    name: 'Sarah Al-Mansoor',
    role: 'Researcher / Author'
  },
  {
    stars: '★★★★☆',
    text: '"The reading halls are quiet, gorgeous, and the digitized indexing dashboard works flawlessly. Recommended to fellow postgraduates."',
    initials: 'RP',
    name: 'Robert Patt',
    role: 'PhD Candidate'
  }
];

const COUNTER_TARGETS = [
  { target: 45, suffix: 'k+', isFloat: false, label: 'Digital & Physical Books' },
  { target: 12, suffix: 'k+', isFloat: false, label: 'Active Readers' },
  { target: 2.5, suffix: 'k+', isFloat: true, label: 'Registered Authors' },
  { target: 850, suffix: '+', isFloat: false, label: 'Daily Study Visitors' }
];

export function Home() {
  const { books, error } = useBooks({ autoFetch: true });
  const [counts, setCounts] = useState(COUNTER_TARGETS.map((c) => `${c.target}${c.suffix}`));
  const [dismissedNotices, setDismissedNotices] = useState(() => {
    const saved = getItem(STORAGE_KEYS.DISMISSED_ANNOUNCEMENTS, []);
    return Array.isArray(saved) ? saved : [];
  });
  const statsSectionRef = useRef(null);
  const animatedOnceRef = useRef(false);

  const handleDismissNotice = useCallback((title) => {
    setDismissedNotices((prev) => {
      if (prev.includes(title)) return prev;
      const next = [...prev, title];
      setItem(STORAGE_KEYS.DISMISSED_ANNOUNCEMENTS, next);
      return next;
    });
  }, []);

  const handleRestoreNotices = useCallback(() => {
    setDismissedNotices([]);
    setItem(STORAGE_KEYS.DISMISSED_ANNOUNCEMENTS, []);
  }, []);

  useScrollReveal([books.length]);

  useEffect(() => {
    document.title = 'Home | BookNest Library Management System';
  }, []);

  useEffect(() => {
    const el = statsSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const timers = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animatedOnceRef.current) {
          animatedOnceRef.current = true;
          COUNTER_TARGETS.forEach((item, idx) => {
            let current = 0;
            const steps = 40;
            const inc = item.target / steps;
            const timer = setInterval(() => {
              current += inc;
              if (current >= item.target) {
                current = item.target;
                clearInterval(timer);
              }
              setCounts((prev) => {
                const next = [...prev];
                next[idx] = `${item.isFloat ? current.toFixed(1) : Math.round(current)}${item.suffix}`;
                return next;
              });
            }, 25);
            timers.push(timer);
          });
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach(clearInterval);
    };
  }, []);

  const visibleAnnouncements = ANNOUNCEMENTS.filter(
    (item) => !dismissedNotices.includes(item.title)
  );

  return (
    <main id="main-content">
      <HeroSection />

      <section className="section bn-sec-lavender">
        <div className="container">
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">Featured Categories</h2>
            <p className="section-subtitle">
              Dive into curated archives spanning various literary and scientific fields.
            </p>
          </div>
          <div className="categories-grid">
            {FEATURED_CATEGORIES.map((item) => (
              <Link
                key={item.category}
                to={`/books?category=${encodeURIComponent(item.category)}`}
                className="category-card scroll-reveal revealed"
              >
                <div className="category-icon-wrapper">{item.icon}</div>
                <h3 className="category-title">{item.category}</h3>
                <p className="category-desc">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section bn-sec-peach">
        <div className="container">
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">Why Choose Our Library?</h2>
            <p className="section-subtitle">
              Discover the premium services and infrastructure configured for academic excellence.
            </p>
          </div>
          <div className="features-grid">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="feature-card scroll-reveal revealed">
                <div className="feature-icon-box">{feat.icon}</div>
                <div className="feature-card-content">
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="stats-section" ref={statsSectionRef}>
        <div className="container">
          <div className="stats-counter-grid">
            {COUNTER_TARGETS.map((stat, idx) => (
              <div key={stat.label} className="counter-card scroll-reveal revealed">
                <div className="counter-number">{counts[idx]}</div>
                <div className="counter-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bn-sec-sky">
        <div className="container">
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">Featured Collections</h2>
            <p className="section-subtitle">
              Examine the highest rated and most heavily referenced academic volumes.
            </p>
          </div>
          {error && (
            <div
              role="status"
              style={{
                backgroundColor: 'var(--accent-light)',
                border: '1px solid var(--accent-color)',
                color: 'var(--text-dark)',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 'var(--spacing-lg)',
                textAlign: 'center',
                fontSize: '0.92rem'
              }}
            >
              Live library sync is temporarily unavailable ({error}). Showing cached BookNest catalog data.
            </div>
          )}
          <FeaturedBooks books={books} ids={[1, 2, 3]} />
          <div className="text-center" style={{ marginTop: 'var(--spacing-xl)' }}>
            <Link to="/books" className="btn btn-dark" style={{ boxShadow: 'none', color: 'var(--bg-white)' }}>
              View Entire Catalog
            </Link>
          </div>
        </div>
      </section>

      <TopRatedBooks limit={3} />

      <PopularBooks limit={3} />

      <section className="section bn-sec-mint">
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">Latest Announcements</h2>
            <p className="section-subtitle">
              Stay informed on upcoming events, academic reviews, and system operations.
            </p>
          </div>
          <div className="announcements-board scroll-reveal revealed">
            {visibleAnnouncements.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)', color: 'var(--text-muted)' }}>
                <p style={{ marginBottom: 'var(--spacing-sm)' }}>All library notices have been dismissed.</p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleRestoreNotices}
                >
                  Restore Notices
                </button>
              </div>
            ) : (
              <>
                {visibleAnnouncements.map((item) => (
                  <div key={item.title} className="announcement-item">
                    <div className="announcement-date">{item.date}</div>
                    <div className="announcement-info" style={{ flex: 1 }}>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      className="announcement-dismiss-btn"
                      aria-label={`Dismiss notice: ${item.title}`}
                      onClick={() => handleDismissNotice(item.title)}
                      title="Dismiss notice"
                    >
                      &times;
                    </button>
                  </div>
                ))}
                {dismissedNotices.length > 0 && (
                  <div style={{ textAlign: 'right', paddingTop: 'var(--spacing-sm)' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleRestoreNotices}
                    >
                      Show All Notices ({ANNOUNCEMENTS.length})
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section bn-sec-yellow">
        <div className="container">
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">What Our Readers Say</h2>
            <p className="section-subtitle">Hear reviews and insights directly from our library members.</p>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="testimonial-premium-card scroll-reveal revealed">
                <div className="rating-stars">{t.stars}</div>
                <p className="testimonial-text">{t.text}</p>
                <div className="testimonial-author-info">
                  <div className="testimonial-premium-avatar">{t.initials}</div>
                  <div>
                    <h4 className="testimonial-author-name">{t.name}</h4>
                    <p className="testimonial-author-role">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title-wrap scroll-reveal revealed">
            <h2 className="section-title">Library Facilities</h2>
            <p className="section-subtitle">
              A visual showcase of our premium physical spaces and modern digital rooms.
            </p>
          </div>
          <div className="facility-gallery-grid">
            {facilityImages.map((fac) => (
              <div key={fac.id} className="facility-card scroll-reveal revealed">
                <img
                  src={fac.image}
                  alt={fac.title}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_BOOK_IMAGE;
                  }}
                />
                <div className="facility-card-overlay">
                  <h3>{fac.title}</h3>
                  <p>{fac.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container scroll-reveal revealed">
        <div className="premium-cta-sec">
          <div className="premium-cta-wrap">
            <h2>Ready to Deep Dive?</h2>
            <p>
              Register a student or community membership account today to unlock real-time book
              booking, reading history tracking, and exclusive study-room reservations.
            </p>
            <div className="cta-btns">
              <Link to="/register" className="btn btn-primary">
                Join BookNest Now
              </Link>
              <Link to="/about" className="btn btn-secondary">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="newsletter-wrapper scroll-reveal revealed">
            <h3 className="newsletter-title" style={{ color: 'var(--primary-color)', marginBottom: '8px' }}>
              Stay Updated
            </h3>
            <p className="section-subtitle">
              Subscribe to our newsletter to receive updates on monthly reading events and new book
              arrivals.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </main>
  );
}

export const HomePage = Home;
export default Home;
