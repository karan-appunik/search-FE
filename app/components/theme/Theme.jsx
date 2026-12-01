import { useEffect, useState } from "react";

import styles from "./ThemeToggle.module.css";

// Light/dark theme for the public website. One choice, remembered
// in the browser ("askmerce-theme"), shared by every page: the home
// page, comparison, privacy, blog and contact. Light by default.
// Pages style dark mode with html[data-theme="dark"].
export const THEME_KEY = "askmerce-theme";

function savedTheme() {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === "dark" || value === "light" ? value : "light";
  } catch {
    return "light";
  }
}

export function applySavedTheme() {
  document.documentElement.setAttribute("data-theme", savedTheme());
}

// Sets the theme before the page is painted (no flash of the wrong
// theme on the first load of a page).
const BEFORE_PAINT = `(function(){var t='light';try{var v=localStorage.getItem('${THEME_KEY}');if(v==='light'||v==='dark')t=v;}catch(e){}document.documentElement.setAttribute('data-theme',t);})();`;

export function ThemeScript() {
  return (
    <script
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }}
    />
  );
}

// The moon/sun button. Also applies the saved theme when the page
// opens through an in-site link (where the script above doesn't run).
export function ThemeToggle() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    applySavedTheme();
    setTheme(savedTheme());
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the theme still switches for this visit.
    }
    setTheme(next);
  }

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      <svg className={styles.moon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg className={styles.sun} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
