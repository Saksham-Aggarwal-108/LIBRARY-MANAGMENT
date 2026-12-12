import { useState } from 'react';
import { communityService } from '../services/libraryService';
import { useToast } from '../hooks/useToast';
import { isValidEmail } from '../utils/validation';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await communityService.subscribeNewsletter(trimmed);
      showToast(res.message || 'Subscribed successfully!', 'success');
      setEmail('');
    } catch (err) {
      showToast(err.message || 'Subscription failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="newsletter-form-container">
      <form className="newsletter-form" id="newsletter-form" noValidate onSubmit={handleSubmit}>
        <div className="newsletter-input-group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Newsletter email address"
          />
          <button
            type="submit"
            className={`btn btn-primary ${submitting ? 'btn-loading' : ''}`}
            disabled={submitting}
          >
            Subscribe
          </button>
        </div>
      </form>
    </div>
  );
}
