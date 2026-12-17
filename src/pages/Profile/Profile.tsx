import { Link } from 'react-router-dom';
import { Helmet } from '@/components/Helmet/Helmet';
import { useAuth } from '@/hooks/useAuth';
import { useProfileContext } from '@/contexts/ProfileContext';
import { ProfileSkeleton } from '@/components/LoadingSkeleton/LoadingSkeleton';
import styles from './Profile.module.css';

export default function Profile() {
  const { user, logout } = useAuth();
  const { activeProfile, loading } = useProfileContext();

  if (loading) {
    return (
      <>
        <Helmet title="Profile | Netflix Clone" />
        <ProfileSkeleton />
      </>
    );
  }

  return (
    <>
      <Helmet title="Profile | Netflix Clone" description="Manage your account settings" />
      <main className={`profile-details-container ${styles.page}`}>
        <Link to="/" className="back-link">
          <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Home
        </Link>

        <div className="profile-header">
          <div className="profile-avatar-image">
            <img
              src={activeProfile?.avatar ?? user?.photoURL ?? 'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png'}
              alt="Profile"
            />
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{activeProfile?.name ?? user?.displayName ?? 'Guest'}</h1>
            <p className="profile-email">{user?.email ?? 'Not signed in'}</p>
            <div className="membership-info">
              <span className="membership-badge">Premium</span>
              <span className="membership-details">4K + HDR</span>
            </div>
          </div>
        </div>

        <div className="profile-sections">
          <div className="profile-section">
            <h2>Account Settings</h2>
            <div className="setting-grid">
              <div className="setting-items">
                <div className="setting-header">
                  <h3>Membership &amp; Billing</h3>
                  <button type="button" className="btn-change">
                    Change Plan
                  </button>
                </div>
                <p className="setting-details">Premium Plan — ₹199/month</p>
                <p className="setting-details">Next billing date: July 05, 2026</p>
              </div>

              <div className="setting-items">
                <div className="setting-header">
                  <h3>Profile and Parental Control</h3>
                  <Link to="/profiles" className="btn-change">
                    Manage
                  </Link>
                </div>
                <p className="setting-details">{activeProfile?.name ?? 'Profile 1'}</p>
                <p className="setting-details">
                  {activeProfile?.isKids ? 'Kids — PG content only' : 'All maturity ratings'}
                </p>
              </div>

              <div className="setting-items">
                <div className="setting-header">
                  <h3>Privacy &amp; Security</h3>
                  <button type="button" className="btn-change">
                    Change Password
                  </button>
                </div>
                <p className="setting-details">Password: ••••••••••••</p>
                <p className="setting-details">Two-factor authentication</p>
              </div>
            </div>
          </div>

          {user && (
            <button type="button" className={styles.signOut} onClick={() => logout()}>
              Sign out of Netflix
            </button>
          )}
        </div>
      </main>
    </>
  );
}
