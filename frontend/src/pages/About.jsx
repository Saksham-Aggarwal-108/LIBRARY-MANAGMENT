import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';

const VALUES = [
  { title: 'Excellence:', desc: 'Curating the finest learning resources.' },
  { title: 'Accessibility:', desc: 'Removing barriers to academic databases.' },
  { title: 'Innovation:', desc: 'Digital index searching and reservation features.' },
  { title: 'Inclusivity:', desc: 'Welcoming environment for all learners.' }
];

const FACILITIES = [
  { title: '🤫 Silent Zones', desc: 'Designated quiet study wings featuring private desks, dividers, and warm reading lamps.' },
  { title: '🖥️ Digital Labs', desc: 'Modern PC stations with high-speed internet and database subscriptions to IEEE, JSTOR, and ACM.' },
  { title: '🤝 Group Rooms', desc: 'Soundproof project rooms equipped with whiteboards and displays for team collaboration.' },
  { title: '☕ Reading Lounge', desc: 'A relaxed, semi-casual seating space where patrons can read magazines, novels, and news.' }
];

const OBJECTIVES = [
  'Complete digitisation of regional historical transcripts and university dissertations.',
  'Progressive expansion of the software development and engineering textbook inventory.',
  'Hosting weekly writing circles, guest book readings, and research methodology workshops.',
  'Bridging local community learning gaps by offering free internet courses to senior citizens and children.'
];

export function About() {
  useEffect(() => {
    document.title = 'About Us | BookNest Library Management System';
  }, []);

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'About' }]} />

      <main id="main-content">
        <section className="section bn-sec-sky">
          <div className="container">
            <div className="about-grid">
              <div className="about-content scroll-reveal revealed">
                <h2>Nurturing Minds, Connecting Ideas</h2>
                <p className="about-p">
                  Established in 2018, BookNest serves as the primary educational and research
                  sanctuary for students, researchers, and community members. We combine a curated
                  classical book repository with modern digital database hubs to create an
                  inclusive, quiet, and inspiring study workspace.
                </p>
                <p className="about-p">
                  We aim to empower every patron by providing free and democratic access to
                  high-quality academic texts, scientific journals, technology documentation, and
                  history archives.
                </p>

                <div className="values-list">
                  {VALUES.map((val) => (
                    <div key={val.title} className="value-item">
                      <span className="value-icon">✓</span>
                      <div>
                        <strong>{val.title}</strong>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.85rem',
                            color: 'var(--text-muted)'
                          }}
                        >
                          {val.desc}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="about-img-wrap scroll-reveal revealed">
                <img
                  src="https://i.pinimg.com/736x/e5/5e/0d/e55e0dfd9b8b95dd74fd4bb19bd58ea6.jpg"
                  alt="Interior architectural view of BookNest study halls"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="section bn-sec-mint">
          <div className="container">
            <div className="section-title-wrap scroll-reveal revealed">
              <h2 className="section-title">Our Premium Facilities</h2>
              <p className="section-subtitle">
                BookNest offers a spectrum of physical study zones and academic utilities.
              </p>
            </div>
            <div className="facilities-grid">
              {FACILITIES.map((fac) => (
                <div key={fac.title} className="facility-card scroll-reveal revealed">
                  <h4>{fac.title}</h4>
                  <p>{fac.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section bn-sec-lavender">
          <div className="container">
            <div className="about-grid" style={{ gridTemplateColumns: '1fr 1.2fr' }}>
              <div className="about-img-wrap scroll-reveal revealed" style={{ boxShadow: 'none' }}>
                <img
                  src="/assets/images/books/book6.jpg"
                  alt="A student researching in front of book bookshelves"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="about-content scroll-reveal revealed">
                <h2>Our Strategic Objectives</h2>
                <p className="about-p">
                  To remain a top-tier learning partner, BookNest works continuously to achieve core
                  developmental objectives:
                </p>
                <ul
                  className="footer-links"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--spacing-sm)',
                    marginTop: 'var(--spacing-md)',
                    marginBottom: 'var(--spacing-lg)'
                  }}
                >
                  {OBJECTIVES.map((obj) => (
                    <li
                      key={obj}
                      style={{ display: 'flex', gap: '10px', color: 'var(--text-muted)' }}
                    >
                      <span style={{ color: 'var(--accent-color)' }}>▶</span> {obj}
                    </li>
                  ))}
                </ul>
                <Link to="/books" className="btn btn-primary">
                  Browse Library Collection
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export const AboutPage = About;
export default About;
