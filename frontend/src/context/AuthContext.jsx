import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';

const TOKEN_KEY = 'roadside_aaa_token';
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [error, setError] = useState('');

  const saveSession = useCallback((authData) => {
    localStorage.setItem(TOKEN_KEY, authData.token);
    setToken(authData.token);
    setUser(authData.user);
    setError('');
    return authData.user;
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const loadCurrentUser = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setError('');
    } catch (requestError) {
      clearSession();
      setError(requestError.response?.data?.message || 'Session expired. Please log in again.');
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const register = useCallback(
    async (formData) => {
      setError('');
      const { data } = await api.post('/auth/register', formData);
      return saveSession(data);
    },
    [saveSession],
  );

  const login = useCallback(
    async (credentials) => {
      setError('');
      const { data } = await api.post('/auth/login', credentials);
      return saveSession(data);
    },
    [saveSession],
  );

  const logout = useCallback(() => {
    clearSession();
    setError('');
  }, [clearSession]);

  const value = useMemo(
    () => ({
      error,
      loading,
      login,
      logout,
      register,
      token,
      user,
    }),
    [error, loading, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export { AuthProvider, useAuth };
