import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api.js';

const DEFAULT_SETTINGS = { currency: 'XOF', theme: 'Light' };
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!getToken()) {
        if (active) setLoading(false);
        return;
      }
      try {
        const data = await api.me();
        if (active) {
          setUser(data.user);
          setSettings({ currency: data.user.currency, theme: data.user.theme });
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();

    const onUnauthorized = () => {
      setUser(null);
      setSettings(DEFAULT_SETTINGS);
    };
    window.addEventListener('lifebalance:unauthorized', onUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('lifebalance:unauthorized', onUnauthorized);
    };
  }, []);

  // Same behaviour as the original app: the theme lives on <body>.
  useEffect(() => {
    document.body.classList.toggle('dark-mode', settings.theme === 'Dark');
  }, [settings.theme]);

  function applyUser(nextUser) {
    setUser(nextUser);
    setSettings({ currency: nextUser.currency, theme: nextUser.theme });
  }

  async function login(email, password) {
    const data = await api.login({ email, password });
    setToken(data.token);
    applyUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const data = await api.register(payload);
    setToken(data.token);
    applyUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // Even if the API is unreachable, the local session must be cleared.
    }
    setToken(null);
    setUser(null);
    setSettings(DEFAULT_SETTINGS);
  }

  async function updateSettings(next) {
    const data = await api.saveSettings(next);
    applyUser(data.user);
    return data.user;
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, settings, login, register, logout, updateSettings }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
