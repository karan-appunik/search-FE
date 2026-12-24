import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { COMPARE_PATH, FONT_LINKS, PageHero, SITE, SiteChrome } from "../../components/site/SiteChrome";
import siteCss from "../../components/site/site.css?url";
import pageCss from "./kv.css?url";

// askmerce.space/keyword-search-vs-ai-search — a plain-language guide
// to the two kinds of store search, with a live "search lab", a
// 5-minute self-test and an honest table. Replaces the old
// /shopify-search-vs-askmerce page (that URL redirects here).
// Keep claims fair: the examples use a made-up store, and keyword
// search is described in general, not as any one platform.
const URL = `${SITE}${COMPARE_PATH}`;
const TITLE = "Keyword Search vs AI Search for Shopify Stores: The Difference";
const DESCRIPTION =
  "Keyword search matches the words shoppers type. AI search understands what they mean. See both on real searches, test your own store in 5 minutes, and learn when each one is enough.";
const PUBLISHED = "2026-12-11";

// Search lab: one made-up store, five searches, two ways to read them.
// words: [word, found in the catalog?]. tags: [label, meaning].
const LAB = [
  {
    q: "couch for a small flat",
    words: [["couch", false], ["for", false], ["a", false], ["small", true], ["flat", true]],
    kw: [["Flat-pack bookshelf", "$89", "shelf"], ["Small-batch soy candle", "$24", "candle"]],
    kwNote: "Matched “small” and “flat” — the products are called sofas, not couches.",
    tags: [["Type", "sofa (couch)"], ["Need", "fits a small room"]],
    ai: [["Compact loveseat", "$649", "sofa"], ["Armless 2-seat sofa", "$560", "sofa"], ["Small sofa bed", "$720", "sofa"]],
    aiNote: "Knew a couch is a sofa, and that a small flat needs a small one.",
  },
  {
    q: "warm jacket for winter hikes",
    words: [["warm", true], ["jacket", true], ["for", false], ["winter", true], ["hikes", false]],
    kw: [["Denim jacket", "$79", "jacket"], ["Warm-white fairy lights", "$18", "lights"], ["Winter jigsaw puzzle", "$22", "puzzle"]],
    kwNote: "Each word matched something — so a denim jacket and fairy lights came up.",
    tags: [["Type", "jacket"], ["Need", "warmth"], ["Use", "hiking, cold weather"]],
    ai: [["Insulated hiking anorak", "$139", "jacket"], ["Waterproof down jacket", "$129", "jacket"], ["Fleece-lined shell", "$98", "jacket"]],
    aiNote: "Read the whole request: a jacket that is warm and made for the outdoors.",
  },
  {
    q: "gift for dad under $50",
    words: [["gift", true], ["for", false], ["dad", false], ["under", false], ["$50", false]],
    kw: [["Gift card", "$25–$200", "gift"], ["Gift wrap service", "$5", "gift"]],
    kwNote: "Only “gift” matched. Who it's for and the budget were ignored.",
    tags: [["Occasion", "gift"], ["Who", "dad"], ["Budget", "under $50"]],
    ai: [["Pour-over coffee set", "$42", "cup"], ["Leather card wallet", "$38", "wallet"], ["BBQ tool set", "$45", "gift"]],
    aiNote: "Picked gifts that suit a dad — and kept every one under $50.",
  },
  {
    q: "something to keep coffee hot",
    words: [["something", false], ["to", false], ["keep", false], ["coffee", true], ["hot", true]],
    kw: [["Whole coffee beans", "$16", "bag"], ["Hot sauce gift set", "$29", "bottle"]],
    kwNote: "“Coffee” and “hot” matched beans and hot sauce. Neither keeps coffee hot.",
    tags: [["Need", "keeps drinks hot"], ["Used with", "coffee"]],
    ai: [["Insulated travel mug", "$32", "cup"], ["Steel vacuum flask", "$36", "bottle"], ["Mug warmer", "$27", "cup"]],
    aiNote: "Understood the job to be done, even though no product name was typed.",
  },
  {
    q: "trail running shoes",
    words: [["trail", true], ["running", true], ["shoes", true]],
    kw: [["Trail running shoes", "$120", "shoe"], ["Waterproof trail runners", "$135", "shoe"]],
    kwNote: "Every word is in the product name, so keyword search gets it right.",
    tags: [["Type", "running shoes"], ["Use", "trails"]],
    ai: [["Trail running shoes", "$120", "shoe"], ["Waterproof trail runners", "$135", "shoe"], ["Grip trail shoes", "$110", "shoe"]],
    aiNote: "Same answer. When shoppers type exact product words, both work.",
    same: true,
  },
];

const ICON = {
  sofa: "M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 17v2M19 17v2",
  jacket: "M9 3l3 2 3-2 5 3v14h-4v-8M9 3L4 6v14h4v-8M12 5v15",
  gift: "M3.5 9h17v11h-17zM2.5 9h19M12 9v11M12 9c-1.5-3-5-4-5.5-2S9 9 12 9zm0 0c1.5-3 5-4 5.5-2S15 9 12 9z",
  cup: "M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M11 3v2",
  shoe: "M3 15.5V9l4 1.5 3-3 2.5 4.5c2 1 4.5 1.3 7.5 1.5 1.2.1 2 .9 2 2V17H3zM3 17h19",
  shelf: "M5 3v18M19 3v18M5 8h14M5 13h14M5 18h14",
  candle: "M9 10h6v11H9zM12 3c1.5 2 1.5 3.5 0 5-1.5-1.5-1.5-3 0-5z",
  lights: "M3 6c6 4 12 4 18 0M7 8v3M12 9v3M17 8v3",
  puzzle: "M4 4h7v3a2 2 0 1 0 4 0V4h5v7h-3a2 2 0 1 0 0 4h3v5h-7v-3a2 2 0 1 0-4 0v3H4z",
  wallet: "M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M16 13h2",
  bag: "M6 7h12l1 13H5zM9 7a3 3 0 0 1 6 0",
  bottle: "M10 2h4v4l2 3v12H8V9l2-3z",
};

const STEPS = {
  kw: [
    ["Splits the search into words", "“gift”, “for”, “dad”, “under”, “$50”"],
    ["Looks for each word in your products", "Titles, tags and descriptions"],
    ["Shows anything that contains them", "Even when the meaning is different"],
  ],
  ai: [
    ["Reads the whole search", "Like a shop assistant would"],
    ["Works out what the shopper wants", "Type, need, who it's for, budget"],
    ["Shows products that fit", "Then applies your own rules"],
  ],
};

// [what shoppers type, keyword search, AI search] — 2 yes, 1 partly, 0 no
const TABLE = [
  ["Exact product names", "“trail running shoes”", [2, "Yes"], [2, "Yes"]],
  ["Small typos", "“lipstik”", [1, "Often, depends on the tool"], [2, "Yes"]],
  ["Other words for the same thing", "“couch” for sofas", [1, "Only with synonym lists you keep by hand"], [2, "Yes, automatically"]],
  ["Describing a need", "“something to keep coffee hot”", [0, "Matches single words"], [2, "Understands the need"]],
  ["Who it's for", "“gift for dad”", [0, "Usually ignored"], [2, "Yes"]],
  ["A price limit", "“under $50”", [0, "Usually ignored"], [2, "Yes"]],
  ["Choosing what shows first", "Boost, demote, hide", [1, "Possible with manual setup"], [2, "Yes, with rules"]],
];

const TEST = [
  ["Another name for a product", "Search a word your shoppers use that isn't in your titles — like “couch” if you sell sofas."],
  ["A need, not a product", "Describe a problem — like “something to keep coffee hot”."],
  ["A person or occasion", "Try “gift for mum” or “present for a 10 year old”."],
  ["A budget", "Add a price — like “jacket under $100”."],
  ["A typo", "Misspell a best-seller by one or two letters."],
  ["A full sentence", "Type it the way you'd ask a shop assistant."],
];

const FAQ = [
  [
    "What is the difference between keyword search and AI search?",
    "Keyword search looks for the exact words a shopper types inside your product titles, tags and descriptions. AI search reads the whole search and works out what the shopper means — the type of product, the need, who it's for and the budget — then shows products that fit, even when they use different words.",
  ],
  [
    "Is keyword search bad?",
    "No. It works well when shoppers type exact product names, model numbers or SKUs. It struggles when shoppers use their own words: other names for products, needs, occasions, budgets or full sentences.",
  ],
  [
    "Do I still need synonym lists with AI search?",
    "Usually not. AI search understands that a couch is a sofa or that “trainers” and “sneakers” are the same thing, so you don't have to keep a list of every word your shoppers might use.",
  ],
  [
    "How can I tell if my Shopify store needs AI search?",
    "Try the 5-minute test on this page. Search your own store with another name for a product, a need, a budget and a full sentence. If several come back empty or wrong, your shoppers are seeing the same thing.",
  ],
  [
    "Can I still choose which products show first?",
    "Yes. With Askmerce you can boost, push down or hide products with Goals & rules, so search follows your priorities, such as new arrivals or items in stock.",
  ],
  [
    "Does AI search change how my store looks?",
    "With Askmerce, no. It works inside the search bar your theme already has, and you switch it on in your theme settings — no code needed.",
  ],
  [
    "Will AI search slow down my store?",
    "Askmerce does its work on its own servers, and only when a shopper searches. Your product pages, cart and checkout are not changed.",
  ],
  [
    "Does AI search change my products?",
    "Askmerce only reads your products and stock so it can search them. It never edits your catalog, and it keeps in sync when products change.",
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
            { "@type": "ListItem", position: 2, name: "Keyword search vs AI search", item: URL },
          ],
        },
        {
          "@type": "Article",
          headline: "Keyword search vs AI search for Shopify stores",
          description: DESCRIPTION,
          url: URL,
          image: `${SITE}/og-image.png`,
          datePublished: PUBLISHED,
          dateModified: PUBLISHED,
          author: { "@type": "Organization", name: "Askmerce", url: `${SITE}/` },
          publisher: { "@type": "Organization", name: "Askmerce", url: `${SITE}/` },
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
  ...FONT_LINKS,
  { rel: "stylesheet", href: siteCss },
  { rel: "stylesheet", href: pageCss },
];

// eslint-disable-next-line react/prop-types
function Thumb({ icon }) {
  return (
    <span className="kv-thumb" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={ICON[icon]} />
      </svg>
    </span>
  );
}

// Plain JS like the rest of the app (no prop-types).
/* eslint-disable react/prop-types */
function Results({ items }) {
  return (
    <ul className="kv-results">
      {items.map(([name, price, icon], i) => (
        <li key={name} style={{ "--i": i }}>
          <Thumb icon={icon} />
          <span className="kv-rname">{name}</span>
          <span className="kv-rprice">{price}</span>
        </li>
      ))}
    </ul>
  );
}
/* eslint-enable react/prop-types */

// Plays through the searches by itself while on screen, until the
// visitor picks one.
function useAutoPlay(count, setIndex) {
  const ref = useRef(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched || !ref.current || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    }, { threshold: 0.35 });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [touched, count, setIndex]);

  return [ref, () => setTouched(true)];
}

const MARK = { 2: "yes", 1: "partly", 0: "no" };

export default function KeywordVsAi() {
  const [index, setIndex] = useState(0);
  const [labRef, stopAuto] = useAutoPlay(LAB.length, setIndex);
  const [missed, setMissed] = useState(() => TEST.map(() => false));
  const item = LAB[index];
  const misses = missed.filter(Boolean).length;

  const verdict =
    misses === 0
      ? ["Tick any search your store got wrong.", "Your score shows up here."]
      : misses <= 2
        ? ["Some shoppers are slipping through.", "A few common kinds of search come back empty or wrong on your store."]
        : ["Many of your shoppers search like this.", "Your search is reading words, not meaning. This is where AI search helps most."];

  return (
    <SiteChrome bleed>
      <main>
        <PageHero
          className="kv-hero"
          crumb="Keyword search vs AI search"
          title={<>Keyword search reads words. <span className="accent">AI search reads people.</span></>}
          lead="Keyword search matches the exact words a shopper types. AI search understands what they mean and shows what fits."
        >
          <div className="kv-ctas">
            <a className="site-btn site-btn-lime" href="#lab">
              Try the search lab
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            <a className="site-btn site-btn-glass" href="#test">Test your own store</a>
          </div>
          <p className="kv-hint">
            Don&apos;t have a Shopify store yet?{" "}
            <a href="https://www.shopify.com/free-trial" target="_blank" rel="noopener noreferrer">Create one on Shopify</a>
          </p>
        </PageHero>

        {/* ---------- search lab ---------- */}
        <section id="lab" className="kv-lab" ref={labRef} aria-labelledby="kv-lab-title">
          <div className="site-wrap">
            <div className="kv-head reveal">
              <h2 id="kv-lab-title">One store. Five searches. Two ways to read them.</h2>
              <p>Pick a search and watch how each kind of search reads it. The store and products are made up; the way each search works is real.</p>
            </div>

            <div className="kv-pills reveal" role="group" aria-label="Choose a search">
              {LAB.map((l, i) => (
                <button
                  key={l.q}
                  type="button"
                  className={i === index ? "on" : undefined}
                  aria-pressed={i === index}
                  onClick={() => { stopAuto(); setIndex(i); }}
                >
                  “{l.q}”
                </button>
              ))}
            </div>

            <div className="kv-arena" key={item.q} aria-live="polite">
              <div className="kv-panel kv-kw">
                <div className="kv-ptop">
                  <span className="kv-badge">Keyword search</span>
                  <span className="kv-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>{item.q}</span>
                </div>
                <p className="kv-label">How it reads the search</p>
                <div className="kv-words">
                  {item.words.map(([w, hit], i) => (
                    <span key={w + i} className={hit ? "hit" : "miss"} style={{ "--i": i }}>
                      {w}
                      <small>{hit ? "found" : "no match"}</small>
                    </span>
                  ))}
                </div>
                <p className="kv-label">What the shopper sees</p>
                <Results items={item.kw} />
                <p className={`kv-note${item.same ? " ok" : " bad"}`}>{item.kwNote}</p>
              </div>

              <div className="kv-vs" aria-hidden="true">vs</div>

              <div className="kv-panel kv-ai">
                <div className="kv-ptop">
                  <span className="kv-badge">AI search</span>
                  <span className="kv-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>{item.q}</span>
                </div>
                <p className="kv-label">How it reads the search</p>
                <div className="kv-tags">
                  {item.tags.map(([label, value], i) => (
                    <span key={label} style={{ "--i": i }}>
                      <small>{label}</small>
                      {value}
                    </span>
                  ))}
                </div>
                <p className="kv-label">What the shopper sees</p>
                <Results items={item.ai} />
                <p className="kv-note ok">{item.aiNote}</p>
              </div>
            </div>

            <div className="kv-dots" aria-hidden="true">
              {LAB.map((l, i) => <span key={l.q} className={i === index ? "on" : undefined} />)}
            </div>
          </div>
        </section>

        {/* ---------- how each works ---------- */}
        <section className="kv-how" aria-labelledby="kv-how-title">
          <div className="site-wrap">
            <div className="kv-head reveal">
              <h2 id="kv-how-title">How each one gets to an answer</h2>
            </div>
            <div className="kv-lanes">
              {[["kw", "Keyword search", "Matches words"], ["ai", "AI search", "Understands meaning"]].map(([key, name, sub], li) => (
                <div key={key} className={`kv-lane kv-lane-${key} reveal`} style={{ "--d": `${li * 0.15}s` }}>
                  <div className="kv-lane-head">
                    <b>{name}</b>
                    <span>{sub}</span>
                  </div>
                  <ol>
                    {STEPS[key].map(([title, text]) => (
                      <li key={title}>
                        <b>{title}</b>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- table ---------- */}
        <section className="kv-table-sec" aria-labelledby="kv-table-title">
          <div className="site-wrap">
            <div className="kv-head reveal">
              <h2 id="kv-table-title">Where the difference shows up</h2>
              <p>An honest look: for exact product names, both work. The gap opens when shoppers use their own words.</p>
            </div>
            <div className="kv-table reveal" role="table" aria-label="Keyword search compared with AI search">
              <div className="kv-tr kv-th" role="row">
                <span role="columnheader">When shoppers search for…</span>
                <span role="columnheader">Keyword search</span>
                <span role="columnheader">AI search</span>
              </div>
              {TABLE.map(([what, example, kw, ai], i) => (
                <div key={what} className="kv-tr" role="row" style={{ "--i": i }}>
                  <span role="rowheader"><b>{what}</b><small>{example}</small></span>
                  <span role="cell" data-label="Keyword search"><i className={`kv-mark ${MARK[kw[0]]}`} aria-hidden="true" />{kw[1]}</span>
                  <span role="cell" data-label="AI search"><i className={`kv-mark ${MARK[ai[0]]}`} aria-hidden="true" />{ai[1]}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- self test ---------- */}
        <section id="test" className="kv-test" aria-labelledby="kv-test-title">
          <div className="site-wrap kv-test-grid">
            <div className="kv-test-head reveal">
              <h2 id="kv-test-title">Is your store&apos;s search losing shoppers?</h2>
              <p>Open your store in another tab and try these six searches. Tick each one that comes back empty or shows the wrong products.</p>
              <div className={`kv-score s${Math.min(misses, 3)}`} aria-live="polite">
                <div className="kv-meter"><span style={{ width: `${(misses / TEST.length) * 100}%` }} /></div>
                <b>{misses} of {TEST.length} missed</b>
                <strong>{verdict[0]}</strong>
                <span>{verdict[1]}</span>
                {misses >= 3 && <a className="site-btn site-btn-lime site-btn-sm" href="https://apps.shopify.com/askmerce">Try Askmerce on your store</a>}
              </div>
            </div>
            <ul className="kv-checks">
              {TEST.map(([title, how], i) => (
                <li key={title} className="reveal" style={{ "--d": `${i * 0.06}s` }}>
                  <label className={missed[i] ? "on" : undefined}>
                    <input
                      type="checkbox"
                      checked={missed[i]}
                      onChange={() => setMissed((m) => m.map((v, j) => (j === i ? !v : v)))}
                    />
                    <span className="kv-box" aria-hidden="true" />
                    <span className="kv-ctext">
                      <b>{title}</b>
                      <span>{how}</span>
                    </span>
                    <span className="kv-flag" aria-hidden="true">Missed</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- when each is enough ---------- */}
        <section className="kv-fit" aria-labelledby="kv-fit-title">
          <div className="site-wrap">
            <div className="kv-head reveal">
              <h2 id="kv-fit-title">Which one does your store need?</h2>
            </div>
            <div className="kv-fit-grid">
              <div className="kv-fit-card reveal">
                <h3>Keyword search is often enough when…</h3>
                <ul>
                  <li>Your catalog is small and product names are obvious</li>
                  <li>Shoppers search by model number, SKU or part code</li>
                  <li>Most searches already return the right products</li>
                </ul>
              </div>
              <div className="kv-fit-card kv-fit-ai reveal" style={{ "--d": ".12s" }}>
                <h3>AI search pays off when…</h3>
                <ul>
                  <li>Shoppers use their own words for your products</li>
                  <li>People shop for a need, an occasion or a person</li>
                  <li>Searches include budgets, sizes or “for…”</li>
                  <li>You see searches with no results in your reports</li>
                </ul>
              </div>
            </div>
            <div className="kv-askmerce reveal">
              <div>
                <h3>AI search that lives in your theme&apos;s search bar.</h3>
                <p>Askmerce adds AI search to Shopify stores. Shoppers search in their own words and find the right products. It reads your products, never changes them, and stays in sync on its own. You decide what shows first with Goals &amp; rules, and suggest ready-made Search questions under the bar.</p>
              </div>
              <div className="kv-askmerce-cta">
                <a className="site-btn site-btn-lime" href="https://apps.shopify.com/askmerce">Get it on the Shopify App Store</a>
                <a className="kv-link" href="/how-it-works">See how it works →</a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="kv-faq" aria-labelledby="kv-faq-title">
          <div className="site-wrap kv-faq-grid">
            <div className="kv-head kv-faq-head reveal">
              <h2 id="kv-faq-title">Questions merchants ask</h2>
              <p>Something else? <Link to="/contact">Send us a message</Link> and we&apos;ll answer it.</p>
            </div>
            <div className="kv-faqlist">
              {FAQ.map(([question, answer], i) => (
                <details key={question} className="reveal" style={{ "--d": `${i * 0.04}s` }} open={i === 0}>
                  <summary><h3>{question}</h3></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="site-wrap">
          <div className="kv-cta reveal">
            <h2>Let shoppers search <span>the way they talk.</span></h2>
            <p>Askmerce brings AI search to your Shopify theme&apos;s search bar. No code, with a free plan.</p>
            <div className="kv-ctas">
              <a className="site-btn site-btn-lime" href="https://apps.shopify.com/askmerce">Get it on the Shopify App Store</a>
              <a className="site-btn site-btn-glass" href="/compare">See it on the home page</a>
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
