import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Loading } from './Loading';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading, loggingOut } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <Loading message="Verifying your BookNest session..." />;
  }

  if (!isAuthenticated) {
    if (loggingOut) {
      return <Navigate to="/" replace />;
    }
    const requestedPath = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${requestedPath}`} replace />;
  }

  return children;
}
