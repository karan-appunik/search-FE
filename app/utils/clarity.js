import { useEffect } from "react";

// Microsoft Clarity (website analytics: visits, scroll, heatmaps)
// for the public website only — home, comparison and privacy pages.
// Never used in the Shopify admin app (/app).
const CLARITY_PROJECT_ID = "zlphh47dgn";

function loadClarity() {
  if (typeof window === "undefined" || window.clarity) {
    return;
  }
  window.clarity = function clarity(...args) {
    (window.clarity.q = window.clarity.q || []).push(args);
  };
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
  document.head.appendChild(script);
}

export function useClarity() {
  useEffect(() => {
    // Not inside the Shopify admin (the home page briefly loads
    // there before opening the dashboard).
    let embedded = false;
    try {
      embedded = window.top !== window.self;
    } catch {
      embedded = true;
    }
    if (!embedded) {
      loadClarity();
    }
  }, []);
}
