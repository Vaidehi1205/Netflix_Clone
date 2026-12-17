import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Helmet } from '@/components/Helmet/Helmet';
import { useAuth } from '@/hooks/useAuth';
import { NETFLIX_LOGO } from '@/types';
import styles from '../Login/Auth.module.css';

export default function Register() {
  const { register, loginWithGoogle, user, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/profiles" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      await register(email, password);
      navigate('/profiles');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet title="Sign Up | Netflix Clone" />
      <div className={styles.page}>
        <div className={styles.overlay} />
        <header className={styles.header}>
          <Link to="/">
            <img src={NETFLIX_LOGO} alt="Netflix" className={styles.logo} />
          </Link>
        </header>

        <main className={styles.formContainer}>
          <h1>Sign Up</h1>
          {error && (
            <div className={styles.error} role="alert">
              {error}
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
              autoComplete="new-password"
              aria-label="Password"
              minLength={6}
            />
            <input
              type="password"
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              aria-label="Confirm password"
            />
            <button type="submit" className={styles.primaryBtn} disabled={submitting}>
              {submitting ? 'Creating account…' : 'Sign Up'}
            </button>
          </form>

          <button type="button" className={styles.googleBtn} onClick={() => loginWithGoogle().then(() => navigate('/profiles'))}>
            <i className="fab fa-google" aria-hidden="true" /> Continue with Google
          </button>

          <p className={styles.links}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </main>
      </div>
    </>
  );
}
