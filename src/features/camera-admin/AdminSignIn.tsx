import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminUnauthorized, type AdminPort, type AdminSession } from './admin-port';

interface AdminSignInProps {
  signIn: AdminPort['signIn'];
  notice: string | null;
  onSuccess: (session: AdminSession) => void;
}

export function AdminSignIn({ notice, onSuccess, signIn }: AdminSignInProps) {
  const [credential, setCredential] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || !credential.trim()) return;

    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError(null);
    try {
      const session = await signIn(credential.trim(), controller.signal);
      if (!controller.signal.aborted) onSuccess(session);
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure instanceof AdminUnauthorized
          ? failure.message
          : 'Could not sign in. Check the camera API and try again.');
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <form className="admin-card admin-signin" onSubmit={submit}>
      <h2>Admin sign-in</h2>
      {notice && <p role="status">{notice}</p>}
      <label htmlFor="admin-credential">Admin credential</label>
      <input
        id="admin-credential"
        type="password"
        value={credential}
        onChange={(event) => setCredential(event.target.value)}
        required
        disabled={pending}
      />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending || !credential.trim()}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
