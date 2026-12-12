import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { ToastNotification } from '../components/ToastNotification';
import { ContactPage } from '../pages/Contact';
import { communityService } from '../services/libraryService';

jest.mock('../services/libraryService', () => ({
  communityService: {
    submitContact: jest.fn(),
    subscribeNewsletter: jest.fn()
  }
}));

function renderContactPage() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <ContactPage />
          <ToastNotification />
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('ContactPage, ContactForm, and FaqAccordion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders hero, verified contact channels, and interactive FAQ accordions', async () => {
    const user = userEvent.setup();
    renderContactPage();

    expect(screen.getByRole('heading', { name: "We'd Love to Hear From You." })).toBeInTheDocument();
    expect(screen.getByText('support@booknest.gmail.com')).toBeInTheDocument();
    expect(screen.getByText('9876543214')).toBeInTheDocument();
    expect(screen.getAllByText('Central library Chitkara').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("We're Here to Help")).toBeInTheDocument();

    const firstFaq = screen.getByRole('button', { name: /How can I create a BookNest account\?/i });
    const secondFaq = screen.getByRole('button', { name: /How can I borrow a book\?/i });

    expect(firstFaq).toHaveAttribute('aria-expanded', 'true');
    expect(secondFaq).toHaveAttribute('aria-expanded', 'false');

    await user.click(secondFaq);
    expect(firstFaq).toHaveAttribute('aria-expanded', 'false');
    expect(secondFaq).toHaveAttribute('aria-expanded', 'true');

    await user.click(secondFaq);
    expect(secondFaq).toHaveAttribute('aria-expanded', 'false');
  });

  test('validates fields, tracks message characters, and submits to backend service', async () => {
    const user = userEvent.setup();
    communityService.submitContact.mockResolvedValue({
      success: true,
      message: 'Thank you! Your message has been received.'
    });

    renderContactPage();

    await user.click(screen.getByRole('button', { name: 'Submit Message' }));
    expect(screen.getByText('Full name is required.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a subject for your message.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Full Name'), 'Parisha Reader');
    await user.type(screen.getByLabelText('Email Address'), 'parisha@example.com');
    await user.type(screen.getByLabelText('Subject'), 'Book Request');
    await user.type(screen.getByLabelText('Message'), 'Please add more clean architecture guides.');

    expect(screen.getByText('42 / 500 characters')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Submit Message' }));

    expect(communityService.submitContact).toHaveBeenCalledWith({
      name: 'Parisha Reader',
      email: 'parisha@example.com',
      subject: 'Book Request',
      phone: '',
      message: 'Please add more clean architecture guides.'
    });
    const confirmations = await screen.findAllByText('Thank you! Your message has been received.');
    expect(confirmations.length).toBeGreaterThanOrEqual(1);
  });
});
