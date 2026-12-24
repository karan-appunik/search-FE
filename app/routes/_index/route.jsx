import { useEffect } from "react";
import { redirect, useNavigate } from "react-router";

import landingCss from "./landing.css?url";
import landingHtml from "./landing.html?raw";
import { LANDING_SECTIONS, LANDING_SECTION_PATHS } from "./sections";
import { CookieConsent } from "../../components/CookieConsent";
import { applySavedTheme } from "../../components/theme/Theme";

// Public landing page (askmerce.space). Installation must start
// from a Shopify-owned surface (App Store requirement 2.3.1), so
// there is no "enter your shop domain" form here; merchants
// install and open the app from Shopify.
// Any sign the request comes from the Shopify admin: open the
// app (the dashboard) straight away.
const ADMIN_PARAMS = ["shop", "host", "embedded", "id_token", "hmac"];

export const loader = async ({ request }) => {
  const url = new URL(request.url);

  if (ADMIN_PARAMS.some((name) => url.searchParams.has(name))) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }

  return null;
};

const SITE = "https://askmerce.space";
const TITLE = "Askmerce: AI search app for Shopify stores";
const DESCRIPTION =
  "Askmerce is an AI search app for Shopify stores. Add it to your store's search bar so shoppers can search in their own words and find the right products. Free plan available.";
const IMAGE = `${SITE}/og-image.png`;

// Questions and answers from the page's "Good to know" section,
// for search engines and AI answer tools. Keep in sync with
// landing.html.
const FAQ = [
  ["What is Askmerce?", "Askmerce is an AI search app for Shopify stores. It lets shoppers search in their own words, with different words, needs, budgets or typos, and shows them matching products from your store."],
  ["How is it different from normal store search?", "Normal search looks for the exact words a shopper types. Askmerce understands what they mean, so “couch” finds sofas and “gift for dad under $50” finds gifts in that price range."],
  ["Do I need to know how to code?", "No. Install the app and switch it on in your theme settings. Everything else happens automatically."],
  ["Will my store look different?", "No. Askmerce works inside the search bar your theme already has, so your design stays as it is."],
  ["What happens when I change products?", "Search updates automatically. New products, edits and stock changes are picked up on their own."],
  ["Can I choose what shows first?", "Yes. Goals & rules let you boost, lower or hide products in search results."],
  ["What are search questions?", "Ready-made questions, such as “What's best for cold weather?”, that shoppers see when they open your search bar. One tap shows the matching products."],
  ["Does Askmerce use my customers' data?", "No. Askmerce reads your product catalog only. It doesn't access your customers' names, emails, addresses or orders."],
  ["How much does it cost?", "Askmerce has a free plan with 500 AI searches a month. Paid plans start at $19 a month with a 7-day free trial."],
  ["Where do I get help?", "Email us at hello@appunik.com."],
];

export const meta = () => [
  { title: TITLE },
  { name: "description", content: DESCRIPTION },
  { tagName: "link", rel: "canonical", href: `${SITE}/` },

  // Link previews (WhatsApp, LinkedIn, Slack, X, ...)
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "Askmerce" },
  { property: "og:url", content: `${SITE}/` },
  { property: "og:title", content: TITLE },
  { property: "og:description", content: DESCRIPTION },
  { property: "og:image", content: IMAGE },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: "Askmerce — Search that understands people." },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: TITLE },
  { name: "twitter:description", content: DESCRIPTION },
  { name: "twitter:image", content: IMAGE },
  { name: "theme-color", content: "#0f172a" },

  // Structured data
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${SITE}/#org`,
          name: "AppUnik",
          email: "hello@appunik.com",
        },
        {
          "@type": "SoftwareApplication",
          name: "Askmerce",
          url: `${SITE}/`,
          image: IMAGE,
          description: DESCRIPTION,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Shopify",
          offers: {
            "@type": "AggregateOffer",
            lowPrice: "0",
            highPrice: "49",
            priceCurrency: "USD",
            offerCount: 3,
          },
          publisher: { "@id": `${SITE}/#org` },
        },
        {
          "@type": "FAQPage",
          mainEntity: FAQ.map(([question, answer]) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        },
      ],
    },
  },
];

export const links = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap",
  },
  { rel: "stylesheet", href: landingCss },
];

// Shown inside the Shopify admin only for a moment if the admin
// loaded this address without its usual parameters: it goes on
// to the dashboard. Outside Shopify (e.g. someone opening the
// app's address directly) the landing page below shows.
function useOpenDashboardWhenEmbedded() {
  const navigate = useNavigate();

  useEffect(() => {
    let embedded = false;

    try {
      embedded = window.top !== window.self;
    } catch {
      embedded = true;
    }

    if (!embedded) {
      return;
    }

    if (window.location.search) {
      window.location.replace(`/app${window.location.search}`);
    } else {
      // Reached from inside the app (e.g. a link to "/"): stay in
      // the app so its Shopify session is kept.
      navigate("/app", { replace: true });
    }
  }, [navigate]);
}

// The section an address points to: askmerce.space/compare, or an
// older link such as askmerce.space/#compare. Null for the top.
function sectionPathFor(pathname, hash) {
  const fromPath = pathname.replace(/^\/+|\/+$/g, "");
  if (LANDING_SECTIONS[fromPath]) {
    return fromPath;
  }
  const id = decodeURIComponent(hash.slice(1));
  return LANDING_SECTION_PATHS.find((p) => LANDING_SECTIONS[p] === id) || null;
}

function scrollToSection(path, behavior) {
  if (!path) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const section = document.getElementById(LANDING_SECTIONS[path]);
  if (section) {
    section.scrollIntoView({ behavior, block: "start" });
  }
}

// Shows the section's own address (askmerce.space/compare) without
// reloading the page or adding a "#".
function showAddress(path) {
  const url = path ? `/${path}` : "/";
  if (window.location.pathname + window.location.hash !== url) {
    window.history.replaceState(window.history.state, "", url);
  }
}

// Opened at a section's address: go to that section once the page
// is ready (the browser and the router would otherwise leave it at
// the top).
function openLinkedSection() {
  const { pathname, hash } = window.location;
  const path = sectionPathFor(pathname, hash);
  if (!path && !hash) {
    return;
  }
  showAddress(path);
  requestAnimationFrame(() => scrollToSection(path, "auto"));
}

// Clicking a section link (/compare, /features, ... or the logo)
// on this page: scroll there smoothly instead of loading the page
// again, and show the section's address.
function onSectionLinkClick(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  const link = event.target.closest && event.target.closest("a[href]");
  const href = link && link.getAttribute("href");
  if (!href || !href.startsWith("/") || link.target) {
    return;
  }
  const path = href.replace(/^\/+|\/+$/g, "");
  if (path !== "" && !LANDING_SECTIONS[path]) {
    return;
  }
  event.preventDefault();
  showAddress(path || null);
  scrollToSection(path || null, "smooth");
}

// Starts the page's animations and the light/dark switch in the
// browser, and stops them when the page is left.
function useLandingBehaviour() {
  useEffect(() => {
    // Opened through an in-site link: the before-paint script
    // doesn't run then, so apply the saved theme here.
    applySavedTheme();

    let stop = null;
    let cancelled = false;

    import("./landing-script.js").then(({ startLanding }) => {
      if (!cancelled) {
        stop = startLanding();
        openLinkedSection();
      }
    });
    document.addEventListener("click", onSectionLinkClick);

    return () => {
      cancelled = true;
      document.removeEventListener("click", onSectionLinkClick);
      if (stop) {
        stop();
      }
      document.documentElement.removeAttribute("data-theme");
    };
  }, []);
}

// Runs before the page paints: inside the admin it hides the page
// while going on to the dashboard; outside it picks the colour
// theme (light unless the visitor chose dark before).
const BEFORE_PAINT = [
  "(function(){var s=window.location.search;if(!s)return;var e=true;try{e=window.top!==window.self;}catch(x){}if(e){document.documentElement.style.visibility='hidden';window.location.replace('/app'+s);}})();",
  "(function(){var t='light';try{var v=localStorage.getItem('askmerce-theme');if(v==='light'||v==='dark')t=v;}catch(e){}document.documentElement.setAttribute('data-theme',t);})();",
].join("");

export default function App() {
  useOpenDashboardWhenEmbedded();
  useLandingBehaviour();

  return (
    <>
      <script
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }}
      />
      <div
        // Static marketing markup kept as HTML so the design stays
        // exactly as approved; it contains no user input.
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: landingHtml }}
      />
      <CookieConsent />
    </>
  );
}
