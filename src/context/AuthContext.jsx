import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useApi } from './ApiContext.jsx';
import { useToast } from './ToastContext.jsx';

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

function normalizeRemoteSession(response, fallback) {
  const userObj = response?.user ?? response ?? {};
  return {
    id: userObj.id || `usr_${Date.now()}`,
    name: userObj.name || fallback.name || fallback.email.split('@')[0],
    email: userObj.email || fallback.email,
    organization: userObj.organization || fallback.organization || '',
    token: response?.token || response?.access_token || null,
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { loginViaApi, signupViaApi } = useApi();
  const { notify } = useToast();
  const [user, setUser] = useState(() => readJson(SESSION_KEY, null));

  const signup = useCallback(
    async ({ name, email, organization, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const remote = await signupViaApi({
        name: name.trim(),
        email: normalizedEmail,
        organization: organization.trim(),
        password,
      });

      if (remote) {
        const session = normalizeRemoteSession(remote, {
          name: name.trim(),
          email: normalizedEmail,
          organization: organization.trim(),
        });
        writeJson(SESSION_KEY, session);
        setUser(session);
        notify(`Welcome, ${session.name}`, { tone: 'success' });
        return session;
      }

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
      notify(`Account created — welcome, ${session.name}`, { tone: 'success' });
      return session;
    },
    [signupViaApi, notify]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      const remote = await loginViaApi({ email: normalizedEmail, password });

      if (remote) {
        const session = normalizeRemoteSession(remote, { email: normalizedEmail });
        writeJson(SESSION_KEY, session);
        setUser(session);
        notify(`Signed in as ${session.name}`, { tone: 'success' });
        return session;
      }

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
      notify(`Signed in as ${session.name}`, { tone: 'success' });
      return session;
    },
    [loginViaApi, notify]
  );

  const logout = useCallback(() => {
    writeJson(SESSION_KEY, null);
    setUser(null);
    notify('Signed out');
  }, [notify]);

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
