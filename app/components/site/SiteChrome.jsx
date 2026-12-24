import { useEffect, useState } from "react";
import { Link } from "react-router";

import logo from "../../assets/askmerce-icon.png";
import { CookieConsent } from "../CookieConsent";
import { ThemeScript, ThemeToggle } from "../theme/Theme";

// Shared header + footer for the public website pages (blog,
// contact, privacy, keyword search vs AI search). Same look as the
// home page: floating glass top bar, mobile menu, four-column
// footer. Styles: site.css (load it in the page's links()).
export const SITE = "https://askmerce.space";
export const CONTACT_EMAIL = "krusha@try.askmerce.space";
export const COMPARE_PATH = "/keyword-search-vs-ai-search";

export const FONT_LINKS = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap",
  },
];

// Fades elements with class "reveal" in as they scroll into view.
// Content is visible without JavaScript: the hidden state is only
// switched on (site-page.rv) once this runs.
function useReveal() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll(".site-page .reveal").forEach((el) => {
      // Already on screen: show at once (no flash on load).
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
      else io.observe(el);
    });
    setOn(true);
    return () => io.disconnect();
  }, []);

  return on;
}

// Plain JS like the rest of the app (no prop-types).
// eslint-disable-next-line react/prop-types
export function SiteChrome({ children, bleed = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const revealOn = useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const closeMenu = (e) => e.target.closest("a") && setMenuOpen(false);

  return (
    <div className={`site-page${bleed ? " site-bleed" : ""}${revealOn ? " rv" : ""}`}>
      <ThemeScript />
      <header className={`site-top${scrolled ? " scrolled" : ""}`}>
        <div className="site-wrap site-bar">
          <Link className="site-brand" to="/">
            <img src={logo} alt="Askmerce logo" width="36" height="36" />
            askmerce
          </Link>
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
          <nav id="site-menu" className={`site-nav${menuOpen ? " open" : ""}`} aria-label="Main" onClick={closeMenu}>
            <a href="/how-it-works">How it works</a>
            <a href="/compare">See the difference</a>
            <a href="/features">Features</a>
            <a href="/pricing">Pricing</a>
          </nav>
          <div className="site-navend">
            <ThemeToggle />
            <a className="site-btn site-btn-lime site-btn-sm" href="https://apps.shopify.com/askmerce">Install</a>
            <button
              type="button"
              className="site-menu-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {children}

      <footer className="site-foot">
        <div className="site-wrap site-foot-grid">
          <div className="site-foot-brand">
            <Link className="site-brand" to="/">
              <img src={logo} alt="" width="34" height="34" />
              askmerce
            </Link>
            <p>AI search for Shopify stores. Shoppers search in their own words and find the products they want.</p>
          </div>
          <nav className="site-foot-col" aria-label="Product">
            <b>Product</b>
            <a href="/how-it-works">How it works</a>
            <a href="/compare">See the difference</a>
            <a href="/features">Features</a>
            <a href="/pricing">Pricing</a>
          </nav>
          <nav className="site-foot-col" aria-label="Resources">
            <b>Resources</b>
            <Link to="/blog">Blog</Link>
            <Link to={COMPARE_PATH}>Keyword search vs AI search</Link>
          </nav>
          <nav className="site-foot-col" aria-label="Company">
            <b>Company</b>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy policy</Link>
            <a href="https://apps.shopify.com/askmerce">Askmerce on the Shopify App Store</a>
          </nav>
        </div>
        <div className="site-wrap site-foot-base">
          <span>© 2026 Askmerce</span>
          <span>Made for Shopify merchants</span>
        </div>
      </footer>

      <CookieConsent />
    </div>
  );
}

// Full-width navy page header with soft moving glows, like the
// home page hero. Used by contact, privacy and the comparison page.
// eslint-disable-next-line react/prop-types
export function PageHero({ eyebrow, title, lead, children, crumb, className = "" }) {
  return (
    <header className={`site-phero ${className}`}>
      <div className="site-phero-bg" aria-hidden="true">
        <span className="site-glow g1" />
        <span className="site-glow g2" />
        <span className="site-glow g3" />
        <span className="site-grid" />
      </div>
      <div className="site-wrap site-phero-in">
        {crumb && (
          <nav className="site-crumbs" aria-label="Breadcrumb">
            <Link to="/">Askmerce</Link> / <span aria-current="page">{crumb}</span>
          </nav>
        )}
        {eyebrow && <p className="site-kicker"><span className="site-kdot" />{eyebrow}</p>}
        <h1>{title}</h1>
        {lead && <p className="site-phero-lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
