import { useCallback, useEffect, useState } from 'react';
import type { AdminSession } from './admin-port';

export function useAdminSession() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const expireSession = useCallback(() => {
    setSession(null);
    setNotice('Session expired. Sign in again.');
  }, []);

  useEffect(() => {
    if (!session) return;
    const timeout = window.setTimeout(expireSession, session.expiresInSeconds * 1000);
    return () => window.clearTimeout(timeout);
  }, [session, expireSession]);

  function signOut() {
    setSession(null);
    setNotice(null);
  }

  return { session, notice, setSession, expireSession, signOut };
}
