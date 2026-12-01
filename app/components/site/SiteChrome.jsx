import { Link } from "react-router";

import logo from "../../assets/askmerce-icon.png";
import { CookieConsent } from "../CookieConsent";
import { ThemeScript, ThemeToggle } from "../theme/Theme";

// Shared header + footer for the public website pages (blog,
// contact). Styles: site.css (load it in the page's links()).
export const SITE = "https://askmerce.space";
export const CONTACT_EMAIL = "krusha@try.askmerce.space";

export const FONT_LINKS = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap",
  },
];

// Plain JS like the rest of the app (no prop-types).
// eslint-disable-next-line react/prop-types
export function SiteChrome({ children }) {
  return (
    <div className="site-page">
      <ThemeScript />
      <header className="site-top">
        <div className="site-wrap">
          <Link className="site-brand" to="/">
            <img src={logo} alt="Askmerce logo" />
            askmerce
          </Link>
          <nav className="site-nav" aria-label="Main">
            <a href="/features">Features</a>
            <a href="/how-it-works">How it works</a>
            <Link to="/blog">Blog</Link>
            <Link to="/contact">Contact</Link>
            <ThemeToggle />
            <a className="site-btn" href="/install">Install</a>
          </nav>
        </div>
      </header>

      {children}

      <footer className="site-foot">
        <div className="site-wrap">
          <span>© 2026 Askmerce by AppUnik</span>
          <span className="site-foot-links">
            <a href="/shopify-search-vs-askmerce">Shopify search vs Askmerce</a>
            <Link to="/blog">Blog</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy policy</Link>
          </span>
        </div>
      </footer>

      <CookieConsent />
    </div>
  );
}
