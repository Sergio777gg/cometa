import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ user: null, status: 'checking', error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api('/auth/session', { signal: controller.signal })
      .then(({ user }) => {
        if (!controller.signal.aborted) setSession({ user, status: user ? 'authenticated' : 'anonymous', error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setSession({ user: null, status: 'unavailable', error });
      });
    return () => controller.abort();
  }, [attempt]);

  const expire = useCallback(() => setSession({ user: null, status: 'anonymous', error: null }), []);

  async function authenticate(action, body) {
    const user = await api('/auth/' + action, { method: 'POST', body });
    setSession({ user, status: 'authenticated', error: null });
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' });
    setSession({ user: null, status: 'signed-out', error: null });
  }

  function retry() {
    setSession({ user: null, status: 'checking', error: null });
    setAttempt((value) => value + 1);
  }

  return (
    <AuthContext.Provider value={{
      ...session, expire, retry, logout,
      login: (credentials) => authenticate('login', credentials),
      register: (credentials) => authenticate('register', credentials),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const session = useContext(AuthContext);
  if (!session) throw new Error('useAuth requiere AuthProvider.');
  return session;
}
