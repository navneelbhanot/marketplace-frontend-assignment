import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { clearSession, getStoredUser, getToken, saveSession, saveUser } from '../utils/storage';
import { AuthContext } from './contexts';

export function AuthProvider({ children }) {
  // Restore the session synchronously so a refresh does not flash the login page.
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user: loggedIn } = await api.login(email, password);
    saveSession(token, loggedIn);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const updateUser = useCallback((next) => {
    saveUser(next);
    setUser(next);
  }, []);

  // Expired or invalid token anywhere in the app ends the session.
  useEffect(() => {
    api.setUnauthorizedHandler(logout);
    return () => api.setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout, updateUser }),
    [user, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
