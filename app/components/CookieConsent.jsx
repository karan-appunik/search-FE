import { useEffect, useState } from "react";

import {
  isEmbedded,
  readConsent,
  saveConsent,
  startAnalytics,
  stopAnalytics,
} from "../utils/clarity";
import styles from "./CookieConsent.module.css";

// Cookie banner for the public website. Analytics (Microsoft
// Clarity) runs only after "Accept". Any element with
// data-cookie-settings (the "Cookie settings" footer link) opens the
// banner again so the visitor can change their choice.
export function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isEmbedded()) {
      return undefined;
    }
    const consent = readConsent();
    if (consent === "granted") {
      startAnalytics();
    } else if (consent === null) {
      setOpen(true);
    }

    function onClick(event) {
      const trigger = event.target.closest && event.target.closest("[data-cookie-settings]");
      if (trigger) {
        event.preventDefault();
        setOpen(true);
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!open) {
    return null;
  }

  function choose(value) {
    saveConsent(value);
    if (value === "granted") {
      startAnalytics();
    } else {
      stopAnalytics();
    }
    setOpen(false);
  }

  return (
    <div className={styles.banner} role="dialog" aria-live="polite" aria-label="Cookie consent">
      <p className={styles.text}>
        We use cookies (Microsoft Clarity) to see how visitors use this site
        and make it better. No ads, no selling data.{" "}
        <a href="/privacy">Privacy policy</a>
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.decline} onClick={() => choose("denied")}>
          Decline
        </button>
        <button type="button" className={styles.accept} onClick={() => choose("granted")}>
          Accept
        </button>
      </div>
    </div>
  );
}
