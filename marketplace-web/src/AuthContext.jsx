import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // On first load, restore the session if a token is saved.
  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setToken(null)) // expired or invalid token
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const { token, user } = await api.login(credentials);
    setToken(token);
    setUser(user);
  };

  const signup = async (details) => {
    const { token, user } = await api.signup(details);
    setToken(token);
    setUser(user);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  // Buyer/seller toggle: saved on the server so it follows the user across devices.
  const setMode = async (lastMode) => {
    const { user } = await api.updateMe({ lastMode });
    setUser(user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, setMode }}>
      {children}
    </AuthContext.Provider>
  );
}
