import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { api, type Profile } from './api';
import { inApp, listenToApp, supabase, type DisplaySettings, type User } from './auth';
import { Assistant } from './pages/Assistant';
import { Medications } from './pages/Medications';
import './styles/tokens.css';
import './styles/app.css';

function applyDisplay(profile: DisplaySettings) {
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
  // undefined while loading, null when signed out.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const userId = user?.id;
  const [page, setPage] = useState<'medicines' | 'assistant'>('medicines');

  useEffect(() => {
    if (inApp) {
      return listenToApp((next, display) => {
        applyDisplay(display);
        setUser(next);
      });
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session ? { id: session.user.id, email: session.user.email ?? '' } : null),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Inside the app, display settings arrive with the sign-in message instead.
    // Display settings are a nicety: keep the defaults if the profile cannot load.
    if (userId && !inApp) api<Profile>('/me').then(applyDisplay, () => {});
  }, [userId]);

  if (user === undefined) return <main><p role="status">Loading…</p></main>;
  if (!user) return <Login />;
  return (
    <main>
      {/* The app has its own tabs and a native Assistant, so this choice is for browsers only. */}
      {!inApp && (
        <nav className="choices" aria-label="Pages">
          {(['medicines', 'assistant'] as const).map((key) => (
            <button key={key} className="choice" aria-current={page === key ? 'page' : undefined} onClick={() => setPage(key)}>
              {key === 'medicines' ? 'Medicines' : 'Assistant'}
            </button>
          ))}
        </nav>
      )}
      {page === 'medicines' && <Medications key={userId} />}
      {/* Stays mounted, so a plan in progress survives a change of page. */}
      {!inApp && <div hidden={page !== 'assistant'}><Assistant key={userId} /></div>}
      {!inApp && (
        <p className="sign-out">
          Signed in as {user.email}.{' '}
          {/* Local scope: do not also sign out this person's phone. */}
          <button className="button-secondary" onClick={() => supabase.auth.signOut({ scope: 'local' })}>Sign out</button>
        </p>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
