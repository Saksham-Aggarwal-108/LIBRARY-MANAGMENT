import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { RegistrationForm } from '../components/RegistrationForm';
import { useAuth } from '../hooks/useAuth';

const REGISTER_HIGHLIGHTS = [
  {
    text: 'Instant digital library card upon sign-up.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    )
  },
  {
    text: 'Track active 14-day loans and due dates online.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    )
  },
  {
    text: 'Personalized reading assistance from Kaira AI.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
  }
];

export function Register() {
  const { isAuthenticated, authLoading } = useAuth();

  useEffect(() => {
    document.title = 'Register | BookNest Library Management System';
  }, []);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Register' }]} />
      <main id="main-content">
        <AuthSplitLayout
          variant="register"
          badgeText="New Membership"
          heading="Become Part of BookNest."
          description="Create your account and discover a world of knowledge, stories and imagination across every academic and literary shelf."
          highlights={REGISTER_HIGHLIGHTS}
          footerStatLabel="Active Readers"
          footerStatValue="12,000+ Members"
        >
          <RegistrationForm />
        </AuthSplitLayout>
      </main>
    </>
  );
}

export const RegisterPage = Register;
export default Register;
