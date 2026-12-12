import { useEffect } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';
import { sanitizeRedirectPath } from '../utils/routing';

const LOGIN_HIGHLIGHTS = [
  {
    text: 'Explore thousands of books.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    )
  },
  {
    text: 'Manage your personal bookshelf.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 8h10M7 12h6M7 16h8" />
      </svg>
    )
  },
  {
    text: 'Discover your next favourite read.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    )
  }
];

export function Login() {
  const { isAuthenticated, authLoading } = useAuth();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    document.title = 'Login | BookNest Library Management System';
  }, []);

  if (!authLoading && isAuthenticated) {
    const dest = sanitizeRedirectPath(searchParams.get('redirect'), '/dashboard');
    return <Navigate to={dest} replace />;
  }

  return (
    <>
      <div className="header-spacer" />
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Login' }]} />
      <main id="main-content">
        <AuthSplitLayout
          variant="login"
          badgeText="Member Access"
          heading="Your Next Chapter Starts Here."
          description="Discover curated print volumes, reserve study copies online, and track your active 14-day loans from one unified digital library workspace."
          highlights={LOGIN_HIGHLIGHTS}
          footerStatLabel="BookNest Collection"
          footerStatValue="45,000+ Volumes & Journals"
        >
          <LoginForm />
        </AuthSplitLayout>
      </main>
    </>
  );
}

export const LoginPage = Login;
export default Login;
