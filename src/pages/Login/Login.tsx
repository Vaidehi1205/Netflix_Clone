import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from '@/components/Helmet/Helmet';
import { useAuth } from '@/hooks/useAuth';
import { NETFLIX_LOGO } from '@/types';
import styles from './Auth.module.css';

export default function Login() {
  const { login, loginWithGoogle, resetPassword, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/profiles';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  if (!loading && user) return <Navigate to={from} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      await loginWithGoogle();
      navigate(from);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  const handleReset = async () => {
    if (!email) {
      setError('Enter your email to reset password');
      return;
    }
    try {
      await resetPassword(email);
      setResetSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email');
    }
  };

  return (
    <>
      <Helmet title="Sign In | Netflix Clone" />
      <div className={styles.page}>
        <div className={styles.overlay} />
        <header className={styles.header}>
          <Link to="/">
            <img src={NETFLIX_LOGO} alt="Netflix" className={styles.logo} />
          </Link>
        </header>

        <main className={styles.formContainer}>
          <h1>Sign In</h1>
          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}
          {resetSent && (
            <div className={styles.success} role="status">
              Password reset email sent. Check your inbox.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              aria-label="Email address"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              aria-label="Password"
              minLength={6}
            />
            <button type="submit" className={styles.primaryBtn} disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <button type="button" className={styles.googleBtn} onClick={handleGoogle}>
            <i className="fab fa-google" aria-hidden="true" /> Continue with Google
          </button>

          <div className={styles.links}>
            <button type="button" className={styles.linkBtn} onClick={handleReset}>
              Forgot password?
            </button>
            <p>
              New to Netflix? <Link to="/register">Sign up now</Link>
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
