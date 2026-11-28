import type { Session } from '@supabase/supabase-js';
import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { api, type Profile } from './api';
import { supabase } from './auth';
import { Medications } from './pages/Medications';
import './styles/tokens.css';
import './styles/app.css';

function applyDisplay(profile: Profile) {
  const root = document.documentElement;
  if (profile.theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = profile.theme;
  if (profile.high_contrast) root.dataset.contrast = 'high';
  else delete root.dataset.contrast;
  root.style.setProperty('--text-scale', String(profile.text_scale));
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setError(result.error.message);
    setBusy(false);
  }

  return (
    <main>
      <h1>Sign in to MedSathi</h1>
      <form onSubmit={signIn}>
        <label>
          Email
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="notice" role="alert">{error}</p>}
        <button className="button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}

function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const userId = session?.user.id;

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Display settings are a nicety: keep the defaults if the profile cannot load.
    if (userId) api<Profile>('/me').then(applyDisplay, () => {});
  }, [userId]);

  if (session === undefined) return <main><p role="status">Loading…</p></main>;
  if (!session) return <Login />;
  return (
    <main>
      <Medications key={userId} />
      <p className="sign-out">
        Signed in as {session.user.email}.{' '}
        <button className="button-secondary" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
