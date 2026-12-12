import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService';
import { getToken, removeToken } from '../services/apiClient';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const checkSession = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return null;
    }

    setAuthLoading(true);
    try {
      const res = await authService.getProfile();
      if (res && res.success && res.user) {
        setUser(res.user);
        return res.user;
      }
      removeToken();
      setUser(null);
      return null;
    } catch (err) {
      removeToken();
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      setAuthLoading(false);
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    setLoggingOut(false);
    const res = await authService.login(credentials);
    if (res && res.user) {
      setUser(res.user);
    }
    return res;
  }, []);

  const register = useCallback(async (userData) => {
    return authService.register(userData);
  }, []);

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await authService.logout();
    } finally {
      removeToken();
      setUser(null);
    }
  }, []);

  const clearLoggingOut = useCallback(() => {
    setLoggingOut(false);
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const res = await authService.updateProfile(profileData);
    if (res && res.user) {
      setUser(res.user);
    }
    return res;
  }, []);

  const changePassword = useCallback(async (passwordData) => {
    return authService.changePassword(passwordData);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      loggingOut,
      clearLoggingOut,
      checkSession,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
      setUser
    }),
    [
      user,
      authLoading,
      loggingOut,
      clearLoggingOut,
      checkSession,
      login,
      register,
      logout,
      updateProfile,
      changePassword
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
