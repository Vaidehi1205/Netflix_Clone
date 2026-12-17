import { memo, useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NETFLIX_LOGO } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import SearchBar from '@/components/SearchBar/SearchBar';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/tv-shows', label: 'TV Shows' },
  { to: '/movies', label: 'Movies' },
  { to: '/new-popular', label: 'New & Popular' },
  { to: '/my-list', label: 'My List' },
];

function NavbarComponent() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname]);

  const toggleMobile = useCallback(() => {
    setMobileOpen((prev) => {
      document.body.style.overflow = !prev ? 'hidden' : '';
      return !prev;
    });
  }, []);

  const profileAvatar =
    user?.photoURL ??
    'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png';

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} aria-label="Main navigation">
        <div className="navbar-brand">
          <Link to="/" aria-label="Netflix home">
            <img src={NETFLIX_LOGO} alt="Netflix logo" className="logo" />
          </Link>
        </div>

        <div className="navbar-nav" role="navigation">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${location.pathname === to ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Open search"
            onClick={() => setSearchOpen(true)}
          >
            <i className="fas fa-search" aria-hidden="true" />
          </button>
          <button type="button" className={styles.iconBtn} aria-label="Notifications">
            <i className="fas fa-bell" aria-hidden="true" />
          </button>

          <div className={styles.profileMenu}>
            <button
              type="button"
              className={styles.profileBtn}
              aria-label="Account menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((p) => !p)}
            >
              <img src={profileAvatar} alt="" className="profile-icon" />
            </button>
            {menuOpen && (
              <div className={styles.dropdown} role="menu">
                <Link to="/profile" role="menuitem" onClick={() => setMenuOpen(false)}>
                  Account
                </Link>
                <Link to="/profiles" role="menuitem" onClick={() => setMenuOpen(false)}>
                  Switch Profile
                </Link>
                <Link to="/continue-watching" role="menuitem" onClick={() => setMenuOpen(false)}>
                  Continue Watching
                </Link>
                {user && (
                  <button type="button" role="menuitem" onClick={() => logout()}>
                    Sign out
                  </button>
                )}
                {!user && (
                  <Link to="/login" role="menuitem" onClick={() => setMenuOpen(false)}>
                    Sign in
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className={`hamburger ${mobileOpen ? 'open' : ''}`}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={toggleMobile}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      <nav
        className={`mobile-nav ${mobileOpen ? 'open' : ''}`}
        aria-label="Mobile navigation"
        onClick={(e) => e.target === e.currentTarget && toggleMobile()}
      >
        {NAV_LINKS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`nav-link ${location.pathname === to ? 'active' : ''}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <SearchBar open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export default memo(NavbarComponent);
