function Footer() {
  return (
    <footer className="service">
      <div className="social-media" aria-label="Social media links">
        <div className="facebook-logo">
          <i className="fa-brands fa-facebook" aria-hidden="true" />
        </div>
        <div className="instagram-logo">
          <i className="fa-brands fa-instagram" aria-hidden="true" />
        </div>
        <div className="twitter-logo">
          <i className="fa-brands fa-twitter" aria-hidden="true" />
        </div>
        <div className="youtube-logo">
          <i className="fa-brands fa-youtube" aria-hidden="true" />
        </div>
      </div>
      <div className="service-division">
        <aside className="footer-column">
          <a href="#audio">Audio Description</a>
          <a href="#investor">Invester Relations</a>
          <a href="#legal">Legal Notices</a>
        </aside>
        <aside className="footer-column">
          <a href="#help">Help Center</a>
          <a href="#jobs">Jobs</a>
          <a href="#cookies">Coookie Preferences</a>
        </aside>
        <aside className="footer-column">
          <a href="#gift">Gift Cards</a>
          <a href="#terms">Term of Use</a>
          <a href="#corporate">Corporate information</a>
        </aside>
        <aside className="footer-column">
          <a href="#media">Media Center</a>
          <a href="#privacy">Privacy</a>
          <a href="#contact">Contact Us</a>
        </aside>
      </div>
      <div className="service-bottom">
        <button type="button" className="service-code-button">
          Service Code
        </button>
        <p className="copyright">© 1997-2026 Netflix, Inc.</p>
      </div>
    </footer>
  );
}

export default Footer;
