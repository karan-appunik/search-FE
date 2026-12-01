import { Link } from "react-router";

import logo from "../../assets/askmerce-icon.png";
import { CookieConsent } from "../../components/CookieConsent";
import { ThemeScript, ThemeToggle } from "../../components/theme/Theme";
import pageCss from "./compare.css?url";

// Public comparison page (askmerce.space/shopify-search-vs-askmerce).
// Written to answer the questions merchants ask search engines and
// AI assistants, in plain words. Keep claims about Shopify's own
// search fair and current.
const SITE = "https://askmerce.space";
const URL = `${SITE}/shopify-search-vs-askmerce`;
const TITLE = "Shopify Search vs Askmerce: Turn More Searches into Sales";
const DESCRIPTION =
  "Shoppers search in their own words. Shopify's built-in search looks for exact matches; Askmerce understands intent and shows the right products.";
const EMAIL = "support@appunik.com";

const ROWS = [
  ["Finds products by their exact words", "Yes", "Yes"],
  ["Handles small typos", "Yes", "Yes"],
  ["Other words for the same thing (“couch” → sofas)", "Only synonyms you add by hand", "Yes, automatically"],
  ["Describes a need (“warm jacket for winter hikes”)", "Matches single words, so results can be wrong", "Understands the whole request"],
  ["Budgets (“gift for dad under $50”)", "No", "Yes"],
  ["Ready-made questions under the search bar", "No", "Yes — Search questions"],
  ["Choose what shows first", "Boosts with the Search & Discovery app", "Boost, demote or exclude with Goals & rules"],
  ["Stays in sync with products and stock", "Yes", "Yes, automatically"],
  ["Works with your theme's search bar", "Yes", "Yes, no code"],
  ["Price", "Included with Shopify", "Free for now"],
];

const FAQ = [
  [
    "Why does my Shopify search show “No results”?",
    "Shopify's built-in search looks for the words a shopper types inside your product titles, tags and descriptions. If the shopper uses a different word (“couch” instead of “sofa”), describes a need, or adds a budget, nothing matches and the page shows “No results”. Askmerce understands what the shopper means and shows the closest products instead.",
  ],
  [
    "Is Shopify's built-in search good enough?",
    "For stores where shoppers type exact product names, often yes. If shoppers search in their own words — needs, occasions, budgets or other names for your products — built-in search misses many of them. That is where Askmerce helps.",
  ],
  [
    "How do I make Shopify search understand synonyms without adding them by hand?",
    "Install Askmerce. It understands other words for the same thing automatically, so “couch” finds sofas without you keeping a synonym list.",
  ],
  [
    "Can shoppers search by budget on Shopify?",
    "Not with the built-in search. With Askmerce, a search like “gift for dad under $50” shows matching products within that price.",
  ],
  [
    "Does Askmerce replace my theme's search bar?",
    "No. Askmerce works inside the search bar your theme already has, so your store looks the same. You switch it on in your theme settings — no code needed.",
  ],
  [
    "Will Askmerce slow down my store?",
    "Askmerce does its work on its own servers, and only when a shopper searches. Your product pages, cart and checkout are not changed.",
  ],
  [
    "How much does Askmerce cost?",
    "Askmerce is free for now.",
  ],
];

export const meta = () => [
  { title: TITLE },
  { name: "description", content: DESCRIPTION },
  { tagName: "link", rel: "canonical", href: URL },
  { property: "og:type", content: "article" },
  { property: "og:site_name", content: "Askmerce" },
  { property: "og:url", content: URL },
  { property: "og:title", content: TITLE },
  { property: "og:description", content: DESCRIPTION },
  { property: "og:image", content: `${SITE}/og-image.png` },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: TITLE },
  { name: "twitter:description", content: DESCRIPTION },
  { name: "twitter:image", content: `${SITE}/og-image.png` },
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Askmerce", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: "Shopify Search vs Askmerce", item: URL },
          ],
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
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap",
  },
  { rel: "stylesheet", href: pageCss },
];

export default function Compare() {

  return (
    <div className="cmp-page">
      <ThemeScript />
      <header className="cmp-top">
        <div className="cmp-wrap">
          <Link className="cmp-brand" to="/">
            <img src={logo} alt="Askmerce logo" />
            askmerce
          </Link>
          <span className="cmp-top-actions">
            <ThemeToggle />
            <a className="cmp-btn" href="/install">Install</a>
          </span>
        </div>
      </header>

      <main className="cmp-wrap">
        <nav className="cmp-crumbs" aria-label="Breadcrumb">
          <Link to="/">Askmerce</Link> / <span>Shopify search vs Askmerce</span>
        </nav>

        <section className="cmp-hero">
          <p className="cmp-eyebrow">Shopify search vs Askmerce</p>
          <h1>
            Turn more searches <span>into sales.</span>
          </h1>
          <p className="cmp-answer">
            Shoppers don&apos;t search in product names — they describe what
            they need, in their own words, often with a budget. Shopify&apos;s
            built-in search looks for exact matches. Askmerce understands the
            intent behind every search and shows the right products, so fewer
            shoppers leave with “No results”.
          </p>
        </section>

        <div className="cmp-table-wrap">
          <table className="cmp-table">
            <thead>
              <tr>
                <th scope="col">What shoppers do</th>
                <th scope="col">Shopify built-in search</th>
                <th scope="col" className="cmp-us">Askmerce</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([what, shopify, us]) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <td data-label="Shopify built-in search">{shopify}</td>
                  <td data-label="Askmerce" className="cmp-us">{us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Same search, two results</h2>
        <div className="cmp-examples">
          <div className="cmp-ex">
            <p className="cmp-q">“couch”</p>
            <p><span className="cmp-tag">Built-in</span> 0 results — the products are called “sofa”.</p>
            <p><span className="cmp-tag cmp-tag-us">Askmerce</span> 3-seat linen sofa, compact loveseat, corner sofa.</p>
          </div>
          <div className="cmp-ex">
            <p className="cmp-q">“warm jacket for winter hikes”</p>
            <p><span className="cmp-tag">Built-in</span> Any jacket — even a light denim one.</p>
            <p><span className="cmp-tag cmp-tag-us">Askmerce</span> Insulated hiking anorak, waterproof down jacket.</p>
          </div>
          <div className="cmp-ex">
            <p className="cmp-q">“gift for dad under $50”</p>
            <p><span className="cmp-tag">Built-in</span> 0 results — budgets aren&apos;t understood.</p>
            <p><span className="cmp-tag cmp-tag-us">Askmerce</span> Gifts for dad, all under $50.</p>
          </div>
        </div>

        <h2>Questions merchants ask</h2>
        <div className="cmp-faq">
          {FAQ.map(([question, answer], i) => (
            <details key={question} open={i === 0}>
              <summary>
                <h3>{question}</h3>
                <span className="cmp-chev" aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>

        <div className="cmp-cta">
          <h2>Say goodbye to “No results”.</h2>
          <a className="cmp-btn cmp-btn-lime" href="/how-it-works">See how Askmerce works</a>
        </div>
      </main>

      <footer className="cmp-foot">
        <div className="cmp-wrap">
          <span>© 2026 Askmerce by AppUnik</span>
          <span>
            <Link to="/blog">Blog</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy policy</Link>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </span>
        </div>
      </footer>
      <CookieConsent />
    </div>
  );
}
