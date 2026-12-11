import { useState, useCallback } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
}

const USERS_KEY = 'cadence_users_v1';
const SESSION_KEY = 'cadence_session_v1';

export const DEMO_USER: AuthUser = {
  id: 'demo-user',
  name: 'Alex Morgan',
  email: 'alex@cadence.app',
};

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function readSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
        return parsed as AuthUser;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(readSession);

  const persistSession = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const login = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }

      if (normalized === DEMO_USER.email && password === 'demo1234') {
        persistSession(DEMO_USER);
        return { ok: true };
      }

      const accounts = readAccounts();
      const match = accounts.find((a) => a.email.toLowerCase() === normalized);
      if (!match) {
        return {
          ok: false,
          error: 'No account found for this email. Sign up or try the Demo Account.',
        };
      }
      if (match.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      persistSession({ id: match.id, name: match.name, email: match.email });
      return { ok: true };
    },
    [persistSession],
  );

  const signup = useCallback(
    (name: string, email: string, password: string): { ok: boolean; error?: string } => {
      const cleanName = name.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (!cleanName) {
        return { ok: false, error: 'Please enter your name.' };
      }
      if (!normalizedEmail || !normalizedEmail.includes('@')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 4) {
        return { ok: false, error: 'Password must be at least 4 characters.' };
      }

      const accounts = readAccounts();
      if (
        normalizedEmail === DEMO_USER.email ||
        accounts.some((a) => a.email.toLowerCase() === normalizedEmail)
      ) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const newAccount: StoredAccount = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email: normalizedEmail,
        password,
      };

      try {
        localStorage.setItem(USERS_KEY, JSON.stringify([...accounts, newAccount]));
      } catch {
        // ignore
      }

      persistSession({
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
      });
      return { ok: true };
    },
    [persistSession],
  );

  const loginWithDemo = useCallback(() => {
    persistSession(DEMO_USER);
  }, [persistSession]);

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  return {
    user,
    login,
    signup,
    loginWithDemo,
    logout,
  };
}
