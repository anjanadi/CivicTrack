import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function AuthForm({ mode }) {
  const { user, authenticate } = useAuth();
  const location = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  // Also handles the redirect right after a successful login.
  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(`/auth/${mode}`, Object.fromEntries(new FormData(e.target)));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <h1>{isRegister ? 'Create an account' : 'Log in'}</h1>
      <form className="form" onSubmit={submit}>
        {isRegister && (
          <label>
            Name
            <input name="name" required maxLength={60} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={isRegister ? 8 : undefined}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{isRegister ? 'Sign up' : 'Log in'}</button>
      </form>
    </>
  );
}
