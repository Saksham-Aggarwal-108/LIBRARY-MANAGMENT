import { useState } from 'react';
import { communityService } from '../services/libraryService';
import { useToast } from '../hooks/useToast';
import { FormInput } from './FormInput';
import { isRequired, isValidEmail, isValidPhone } from '../utils/validation';

const MAX_MESSAGE_LENGTH = 500;

const INITIAL_VALUES = {
  name: '',
  email: '',
  subject: '',
  phone: '',
  message: ''
};

function UserIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function SubjectIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function ContactForm() {
  const { showToast } = useToast();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const validateField = (field, val) => {
    if (field === 'name') {
      return !isRequired(val) ? 'Full name is required.' : '';
    }
    if (field === 'email') {
      if (!isRequired(val)) return 'Email address is required.';
      return !isValidEmail(val.trim()) ? 'Please enter a valid email address.' : '';
    }
    if (field === 'subject') {
      if (!isRequired(val)) return 'Please enter a subject for your message.';
      return val.trim().length < 3 ? 'Subject must be at least 3 characters.' : '';
    }
    if (field === 'phone') {
      if (!isRequired(val)) return '';
      return !isValidPhone(val.trim()) ? 'Phone must contain 10-14 digits.' : '';
    }
    if (field === 'message') {
      if (!isRequired(val)) return 'Message cannot be empty.';
      if (val.trim().length < 10) return 'Message must be at least 10 characters.';
      if (val.length > MAX_MESSAGE_LENGTH) {
        return `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`;
      }
      return '';
    }
    return '';
  };

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    setSubmitStatus(null);
    const err = validateField(field, val);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: validateField('name', values.name),
      email: validateField('email', values.email),
      subject: validateField('subject', values.subject),
      phone: validateField('phone', values.phone),
      message: validateField('message', values.message)
    };
    setErrors(nextErrors);
    setTouched({ name: true, email: true, subject: true, phone: Boolean(values.phone), message: true });

    if (Object.values(nextErrors).some(Boolean)) {
      setSubmitStatus({ type: 'error', text: 'Please fix the highlighted errors before sending.' });
      showToast('Please correct the highlighted form errors.', 'error');
      return;
    }

    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const res = await communityService.submitContact({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        phone: values.phone.trim(),
        message: values.message.trim()
      });
      const successMsg = res.message || 'Thank you! Your message was sent successfully.';
      setSubmitStatus({ type: 'success', text: successMsg });
      showToast(successMsg, 'success');
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
    } catch (err) {
      const errorMsg = err.message || 'Unable to deliver your message right now. Please try again.';
      setSubmitStatus({ type: 'error', text: errorMsg });
      showToast(errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const charCount = values.message.length;
  const nearLimit = charCount >= MAX_MESSAGE_LENGTH - 50;

  return (
    <div className="contact-form-card scroll-reveal revealed">
      <div className="contact-form-header">
        <h2>Send Us a Message</h2>
        <p>Fill out the form below and a BookNest team member will respond promptly.</p>
      </div>

      {submitStatus && (
        <div
          role={submitStatus.type === 'error' ? 'alert' : 'status'}
          className={`contact-submit-banner contact-submit-banner--${submitStatus.type}`}
        >
          <span aria-hidden="true">{submitStatus.type === 'success' ? '✓' : '⚠️'}</span>
          <span>{submitStatus.text}</span>
        </div>
      )}

      <form id="contact-form" noValidate onSubmit={handleSubmit}>
        <div className="contact-form-row">
          <FormInput
            id="contact-name"
            label="Full Name"
            value={values.name}
            onChange={handleChange('name')}
            placeholder="Enter your full name"
            autoComplete="name"
            icon={<UserIcon />}
            error={errors.name}
            touched={touched.name}
          />

          <FormInput
            id="contact-email"
            label="Email Address"
            type="email"
            value={values.email}
            onChange={handleChange('email')}
            placeholder="you@example.com"
            autoComplete="email"
            icon={<MailIcon />}
            error={errors.email}
            touched={touched.email}
          />
        </div>

        <div className="contact-form-row">
          <FormInput
            id="contact-subject"
            label="Subject"
            value={values.subject}
            onChange={handleChange('subject')}
            placeholder="Membership, borrowing, or catalog help"
            icon={<SubjectIcon />}
            error={errors.subject}
            touched={touched.subject}
          />

          <FormInput
            id="contact-phone"
            label="Phone Number (Optional)"
            type="tel"
            value={values.phone}
            onChange={handleChange('phone')}
            placeholder="Optional contact number"
            autoComplete="tel"
            icon={<PhoneIcon />}
            error={errors.phone}
            touched={touched.phone}
          />
        </div>

        <FormInput
          id="contact-message"
          label="Message"
          type="textarea"
          rows={5}
          maxLength={MAX_MESSAGE_LENGTH}
          value={values.message}
          onChange={handleChange('message')}
          placeholder="Write your question, feedback, or support request here..."
          error={errors.message}
          touched={touched.message}
        />

        <div className="contact-char-row">
          <span>Minimum 10 characters required</span>
          <span
            id="contact-char-counter"
            className={nearLimit ? 'contact-char-counter--warn' : ''}
          >
            {charCount} / {MAX_MESSAGE_LENGTH} characters
          </span>
        </div>

        <button
          type="submit"
          className={`btn btn-primary contact-submit-btn ${submitting ? 'btn-loading' : ''}`}
          disabled={submitting}
        >
          Submit Message
        </button>
      </form>
    </div>
  );
}
