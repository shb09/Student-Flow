import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      API.get('/auth/me')
        .then((res) => setUser(res.data.data))
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const data = res.data.data;
    if (data.token) {
      localStorage.setItem('token', data.token);
      setUser(data);
    }
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await API.post('/auth/register', { name, email, password });
    return res.data;
  };

  const googleLogin = () => {
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/auth/google`;
    window.location.href = url;
  };

  const handleGoogleCallback = useCallback(async (token) => {
    if (!token) {
      const params = new URLSearchParams(window.location.search);
      token = params.get('token');
    }
    if (!token) return null;

    localStorage.setItem('token', token);
    try {
      const res = await API.get('/auth/me');
      const userData = res.data.data;
      setUser(userData);
      window.history.replaceState({}, document.title, window.location.pathname);
      return userData;
    } catch (err) {
      console.error('[Auth] Failed to fetch user after Google callback:', err.message);
      localStorage.removeItem('token');
      return null;
    }
  }, []);

  const completeProfile = async (rollNumber) => {
    const res = await API.post('/auth/complete-profile', { rollNumber });
    const data = res.data.data;
    if (data.token) {
      localStorage.setItem('token', data.token);
      setUser(data);
    }
    return res.data;
  };

  const verifyEmail = async (token) => {
    const res = await API.get(`/auth/verify-email/${token}`);
    return res.data;
  };

  const resendVerification = async (email) => {
    const res = await API.post('/auth/resend-verification', { email });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
  };

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, googleLogin, handleGoogleCallback,
      completeProfile, verifyEmail, resendVerification, logout, updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
