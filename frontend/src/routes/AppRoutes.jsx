import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { Loading } from '../components/Loading';
import { useAuth } from '../hooks/useAuth';

// Route-based code splitting with React.lazy() & Suspense
const Home = lazy(() => import('../pages/Home').then((m) => ({ default: m.Home })));
const About = lazy(() => import('../pages/About').then((m) => ({ default: m.About })));
const Books = lazy(() => import('../pages/Books').then((m) => ({ default: m.Books })));
const BookDetails = lazy(() =>
  import('../pages/BookDetails').then((m) => ({ default: m.BookDetails }))
);
const Login = lazy(() => import('../pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('../pages/Register').then((m) => ({ default: m.Register })));
const Gallery = lazy(() => import('../pages/Gallery').then((m) => ({ default: m.Gallery })));
const Contact = lazy(() => import('../pages/Contact').then((m) => ({ default: m.Contact })));
const Notifications = lazy(() =>
  import('../pages/Notifications').then((m) => ({ default: m.Notifications }))
);
const NotFound = lazy(() => import('../pages/NotFound').then((m) => ({ default: m.NotFound })));

const DashboardOverview = lazy(() =>
  import('../pages/Dashboard').then((m) => ({ default: m.DashboardOverview }))
);
const DashboardIssued = lazy(() =>
  import('../pages/Dashboard').then((m) => ({ default: m.DashboardIssued }))
);
const DashboardReserved = lazy(() =>
  import('../pages/Dashboard').then((m) => ({ default: m.DashboardReserved }))
);
const DashboardHistory = lazy(() =>
  import('../pages/Dashboard').then((m) => ({ default: m.DashboardHistory }))
);
const DashboardProfile = lazy(() =>
  import('../pages/Dashboard').then((m) => ({ default: m.DashboardProfile }))
);
const DashboardPassword = lazy(() =>
  import('../pages/Dashboard').then((m) => ({ default: m.DashboardPassword }))
);

/**
 * Preserves compatibility with legacy `book-details.html?id=X` URLs
 */
function LegacyBookDetailsRedirect() {
  const [params] = useSearchParams();
  const id = params.get('id');
  return <Navigate to={id ? `/books/${id}` : '/books'} replace />;
}

/**
 * Preserves compatibility with legacy `books.html?search=...&category=...` URLs
 */
function LegacyBooksRedirect() {
  const [params] = useSearchParams();
  const qs = params.toString();
  return <Navigate to={qs ? `/books?${qs}` : '/books'} replace />;
}

/**
 * Application routing tree with public pages, dynamic book details, protected nested
 * dashboard routes, `/profile` alias, legacy HTML redirects, and 404 fallback.
 */
export function AppRoutes() {
  const location = useLocation();
  const { loggingOut, clearLoggingOut } = useAuth();

  useEffect(() => {
    if (loggingOut && location.pathname === '/') {
      clearLoggingOut?.();
    }
  }, [location.pathname, loggingOut, clearLoggingOut]);

  return (
    <Suspense fallback={<Loading message="Loading BookNest..." />}>
      <Routes>
        <Route element={<MainLayout />}>
          {/* Primary Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/books" element={<Books />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          {/* Protected Dashboard with Nested Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<DashboardOverview />} />
            <Route path="issued" element={<DashboardIssued />} />
            <Route path="reserved" element={<DashboardReserved />} />
            <Route path="history" element={<DashboardHistory />} />
            <Route path="profile" element={<DashboardProfile />} />
            <Route path="password" element={<DashboardPassword />} />
          </Route>

          {/* Legacy HTML Route Compatibility */}
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/loading.html" element={<Navigate to="/" replace />} />
          <Route path="/about.html" element={<Navigate to="/about" replace />} />
          <Route path="/books.html" element={<LegacyBooksRedirect />} />
          <Route path="/book-details.html" element={<LegacyBookDetailsRedirect />} />
          <Route path="/gallery.html" element={<Navigate to="/gallery" replace />} />
          <Route path="/contact.html" element={<Navigate to="/contact" replace />} />
          <Route path="/login.html" element={<Navigate to="/login" replace />} />
          <Route path="/register.html" element={<Navigate to="/register" replace />} />
          <Route path="/user-dashboard.html" element={<Navigate to="/dashboard" replace />} />

          {/* Custom 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
