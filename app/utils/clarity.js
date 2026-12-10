// Microsoft Clarity (website analytics: visits, scroll, heatmaps) and
// Google Tag Manager for the public website only — home, blog,
// contact, comparison and privacy pages.
// Never used in the Shopify admin app (/app). It only loads after
// the visitor accepts cookies (see components/CookieConsent.jsx).
const CLARITY_PROJECT_ID = "zlphh47dgn";
const CONSENT_KEY = "askmerce-cookie-consent";

export function readConsent() {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked (private mode): the choice lasts for this visit.
  }
}

// True inside the Shopify admin (the home page briefly loads there
// before opening the dashboard): no banner and no analytics there.
export function isEmbedded() {
  try {
    return window.top !== window.self;
  } catch {
    return true;
  }
}

function loadClarity() {
  if (!window.clarity) {
    window.clarity = function clarity(...args) {
      (window.clarity.q = window.clarity.q || []).push(args);
    };
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
    document.head.appendChild(script);
  }
}

// Google Tag Manager, same rules as Clarity: public website only,
// and only after the visitor accepts cookies. Loaded once per page.
const GTM_CONTAINER_ID = "GTM-T5VCC6TH";

function gtag() {
  window.dataLayer.push(arguments);
}

function loadGoogleTagManager() {
  window.dataLayer = window.dataLayer || [];
  if (window.askmerceGtmLoaded) {
    gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  window.askmerceGtmLoaded = true;
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  gtag("js", new Date());
  window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`;
  document.head.prepend(script);
}

export function startAnalytics() {
  loadClarity();
  window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  loadGoogleTagManager();
}

// Visitor declined after accepting earlier: stop Clarity and let it
// remove its cookies.
export function stopAnalytics() {
  if (window.clarity) {
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    window.clarity("consent", false);
  }
  if (window.askmerceGtmLoaded) {
    gtag("consent", "update", { analytics_storage: "denied" });
  }
}
