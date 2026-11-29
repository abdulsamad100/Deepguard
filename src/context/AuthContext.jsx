import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const USERS_KEY = 'deepguard-demo-users';
const SESSION_KEY = 'deepguard-demo-session';

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJson(SESSION_KEY, null));

  const signup = useCallback(({ name, email, organization, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readJson(USERS_KEY, []);
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists. Try logging in instead.');
    }

    const record = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      organization: organization.trim(),
      password,
      createdAt: new Date().toISOString(),
    };
    writeJson(USERS_KEY, [...users, record]);

    const session = {
      id: record.id,
      name: record.name,
      email: record.email,
      organization: record.organization,
    };
    writeJson(SESSION_KEY, session);
    setUser(session);
    return session;
  }, []);

  const login = useCallback(({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = readJson(USERS_KEY, []);
    const match = users.find((u) => u.email === normalizedEmail);
    if (!match || match.password !== password) {
      throw new Error('Invalid email or password. Create an account if you are new here.');
    }

    const session = {
      id: match.id,
      name: match.name,
      email: match.email,
      organization: match.organization,
    };
    writeJson(SESSION_KEY, session);
    setUser(session);
    return session;
  }, []);

  const logout = useCallback(() => {
    writeJson(SESSION_KEY, null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      signup,
      logout,
    }),
    [user, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
