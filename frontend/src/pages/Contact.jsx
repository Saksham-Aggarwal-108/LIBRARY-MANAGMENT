import { useEffect, useRef } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { ContactCard } from '../components/ContactCard';
import { ContactForm } from '../components/ContactForm';
import { FaqAccordion } from '../components/FaqAccordion';

const CONTACT_CHANNELS = [
  {
    title: 'Email Us',
    description: 'Send us your questions and feedback.',
    value: 'support@booknest.gmail.com',
    href: 'mailto:support@booknest.gmail.com',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    )
  },
  {
    title: 'Call Us',
    description: 'Get assistance from our support team.',
    value: '9876543214',
    href: 'tel:9876543214',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    )
  },
  {
    title: 'Our Location',
    description: 'Find our library or organization.',
    value: 'Central library Chitkara',
    href: null,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    )
  }
];

const FAQ_ITEMS = [
  {
    question: 'How can I create a BookNest account?',
    answer:
      'Click "Register" in the navigation bar (or visit /register), enter your full name, username, email address, and a secure password, accept the library terms, and submit. Your digital library card is generated immediately so you can log in and start borrowing.'
  },
  {
    question: 'How can I borrow a book?',
    answer:
      'Browse the catalog on the Books page, open any available title to view its details, and click "Borrow Book". You must be signed in to your BookNest account; loans are active for a standard 14-day period.'
  },
  {
    question: 'How can I check my borrowed books?',
    answer:
      'Once signed in, open your Member Dashboard and select "Issued Books" or "Borrowing History". You can review issue dates, due dates, days remaining, overdue notices, and process returns directly.'
  },
  {
    question: 'How can I contact support?',
    answer:
      'You can submit an inquiry directly through the "Send Us a Message" form on this page, email support@booknest.gmail.com, call 9876543214 during library hours, or visit Central library Chitkara.'
  },
  {
    question: 'How can I reset my password?',
    answer:
      'Visit the Login page and click "Forgot Password?" below the password field. Enter your registered username or email to receive a verification code, then enter a new password to regain access to your account.'
  }
];

export function Contact() {
  const formSectionRef = useRef(null);

  useEffect(() => {
    document.title = 'Contact Us | BookNest Library Management System';
  }, []);

  const handleScrollToForm = () => {
    if (formSectionRef.current) {
      formSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />

      <main id="main-content" className="contact-page-wrap">
        {/* 1. Navy Hero Section */}
        <section className="contact-hero">
          <div className="container">
            <div className="contact-hero-grid">
              <div className="anim-slide-up">
                <span className="contact-hero-badge">CONTACT US</span>
                <h1 className="contact-hero-title">We&apos;d Love to Hear From You.</h1>
                <p className="contact-hero-subtitle">
                  Have a question, suggestion or need assistance? Our team is here to help you make
                  the most of your BookNest experience.
                </p>
                <div className="contact-hero-actions">
                  <button
                    type="button"
                    id="contact-scroll-cta"
                    className="btn btn-primary contact-hero-cta"
                    onClick={handleScrollToForm}
                  >
                    <span>Write a Message</span>
                    <span aria-hidden="true">↓</span>
                  </button>
                </div>
              </div>

              <div className="contact-hero-visual anim-slide-up">
                <img
                  src="/assets/images/gallery/gallery7.jpg"
                  alt="BookNest Central Library Interior"
                  decoding="async"
                />
                <div className="contact-hero-visual-caption">
                  <div>
                    <strong>Central Circulation Desk</strong>
                    <span>Central library Chitkara</span>
                  </div>
                  <span className="contact-status-dot">Support Active</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. "We're Here to Help" Banner & Contact Channel Cards */}
        <section className="contact-cards-section">
          <div className="container">
            <div className="contact-help-banner">
              <div className="contact-help-banner-left">
                <span className="contact-help-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </span>
                <div>
                  <h2>We&apos;re Here to Help</h2>
                  <p>
                    Reach our librarians for borrowing support, digital catalog inquiries, or
                    study-room assistance.
                  </p>
                </div>
              </div>
              <span className="badge badge-available">Mon – Sat Assistance</span>
            </div>

            <div className="contact-cards-grid">
              {CONTACT_CHANNELS.map((channel) => (
                <ContactCard
                  key={channel.title}
                  icon={channel.icon}
                  title={channel.title}
                  description={channel.description}
                  value={channel.value}
                  href={channel.href}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Contact Form + Front Desk Details */}
        <section
          id="contact-form-section"
          ref={formSectionRef}
          className="contact-main-section"
        >
          <div className="container">
            <div className="contact-main-grid">
              <aside className="contact-side-card scroll-reveal-left revealed">
                <h3>Library Support Desk</h3>
                <p>
                  Our administration and circulation librarians handle membership onboarding, book
                  reservations, and academic journal guidance.
                </p>

                <ul className="contact-hours-list">
                  <li>
                    <strong>Monday – Friday</strong>
                    <span>8:00 AM – 8:00 PM</span>
                  </li>
                  <li>
                    <strong>Saturday</strong>
                    <span>9:00 AM – 5:00 PM</span>
                  </li>
                  <li>
                    <strong>Sunday</strong>
                    <span>Closed</span>
                  </li>
                </ul>

                <div className="contact-side-note">
                  <strong>Need immediate book discovery help?</strong>
                  <br />
                  Try our Kaira AI assistant in the bottom-right corner to search live book
                  availability or check borrowing rules anytime.
                </div>
              </aside>

              <ContactForm />
            </div>
          </div>
        </section>

        {/* 4. Interactive FAQ Accordion Section */}
        <section className="contact-faq-section" id="contact-faq-section">
          <div className="container">
            <div className="section-title-wrap scroll-reveal revealed">
              <h2 className="section-title">Frequently Asked Questions</h2>
              <p className="section-subtitle">
                Quick answers to common questions about memberships, borrowing, and account access.
              </p>
            </div>

            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </section>
      </main>
    </>
  );
}

export const ContactPage = Contact;
export default Contact;
