import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

const SESSION_HINT_KEY = 'kasi_has_session';

const PROTECTED_PATH_PREFIXES = [
  '/dashboard',
  '/chats',
  '/logistics',
  '/fulfilment',
  '/customers',
  '/clients',
  '/sales',
  '/invoices',
  '/payments',
  '/billing',
  '/products',
  '/services',
  '/bookings',
  '/analytics',
  '/settings',
  '/help',
  '/onboarding',
  '/kasisalienceadministration',
];

function shouldCheckSessionOnMount() {
  try {
    if (localStorage.getItem(SESSION_HINT_KEY) === '1') return true;
    const path = window.location.pathname;
    return PROTECTED_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));
  } catch {
    return false;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => shouldCheckSessionOnMount());

  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/me', { _skipRetry: true });
      setUser(res.data);
      try {
        localStorage.setItem(SESSION_HINT_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
    } catch {
      setUser(null);
      try {
        localStorage.removeItem(SESSION_HINT_KEY);
      } catch {
        // ignore storage restrictions
      }
    }
  }, []);

  // Only hit /api/auth/me on mount when the visitor has a session hint or is on a protected app route
  useEffect(() => {
    if (!shouldCheckSessionOnMount()) {
      return;
    }
    fetchUser().finally(() => setLoading(false));
  }, [fetchUser]);

  // Listen for auth-logout events fired by the axios interceptor when refresh fails
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null);
      try {
        localStorage.removeItem(SESSION_HINT_KEY);
      } catch {
        // ignore storage restrictions
      }
    };
    window.addEventListener('auth-logout', handleForceLogout);
    return () => window.removeEventListener('auth-logout', handleForceLogout);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/api/auth/login', { email, password });
      const data = res.data;

      if (data.requires_2fa) {
        return { requires_2fa: true, temp_token: data.temp_token };
      }

      setUser(data.user);
      try {
        localStorage.setItem(SESSION_HINT_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
      return data.user;
    } catch (error) {
      if (error.response?.data?.email_unverified) {
        const customErr = new Error(error.response.data.message || 'Email not verified');
        customErr.email_unverified = true;
        customErr.email = error.response.data.email || email;
        throw customErr;
      }
      const message = error.response?.data?.message || 'Login failed';
      throw new Error(message);
    }
  };

  const signup = async (businessName, email, password, businessType) => {
    try {
      const res = await api.post('/api/auth/register', {
        business_name: businessName,
        email,
        password,
        business_type: businessType,
      });
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Signup failed';
      throw new Error(message);
    }
  };

  const loginWithGoogle = async (credential, businessType = null) => {
    try {
      const res = await api.post('/api/auth/google', { credential, business_type: businessType });
      const data = res.data;

      setUser(data.user);
      try {
        localStorage.setItem(SESSION_HINT_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
      return data.user;
    } catch (error) {
      const message = error.response?.data?.message || 'Google authentication failed';
      throw new Error(message);
    }
  };

  const verifyEmail = async (email, code) => {
    try {
      const res = await api.post('/api/auth/verify-email', { email, code });
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Verification failed';
      throw new Error(message);
    }
  };

  const resendVerificationCode = async (email) => {
    try {
      const res = await api.post('/api/auth/resend-verification', { email });
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend code';
      throw new Error(message);
    }
  };

  const verify2Fa = async (temp_token, code) => {
    try {
      const res = await api.post('/api/auth/login/verify-2fa', { temp_token, code });
      const data = res.data;

      setUser(data.user);
      try {
        localStorage.setItem(SESSION_HINT_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
      return data.user;
    } catch (error) {
      const message = error.response?.data?.message || '2FA Verification failed';
      throw new Error(message);
    }
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.post('/api/auth/forgot-password', { email });
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset email';
      throw new Error(message);
    }
  };

  const resetPassword = async (resetToken, password) => {
    try {
      const res = await api.post('/api/auth/reset-password', { token: resetToken, password });
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password';
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Even if the server call fails, clear client-side state
    }
    try {
      localStorage.removeItem(SESSION_HINT_KEY);
    } catch {
      // ignore storage restrictions
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, loginWithGoogle, verifyEmail, resendVerificationCode, verify2Fa, forgotPassword, resetPassword, logout, loading, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
