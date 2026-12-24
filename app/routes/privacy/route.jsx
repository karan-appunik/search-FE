import { useEffect, useState } from "react";

import { FONT_LINKS, PageHero, SITE, SiteChrome } from "../../components/site/SiteChrome";
import siteCss from "../../components/site/site.css?url";
import privacyCss from "./privacy.css?url";

// Public privacy policy (askmerce.space/privacy), linked from every
// page footer and used as the App Store listing's policy URL. Keep
// the wording accurate to what the app and the website really do.
const EMAIL = "support@appunik.com";
const TITLE = "Privacy Policy — Askmerce";
const DESCRIPTION = "How Askmerce by AppUnik collects, uses and protects information.";

export const meta = () => [
  { title: TITLE },
  { name: "description", content: DESCRIPTION },
  { tagName: "link", rel: "canonical", href: `${SITE}/privacy` },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "Askmerce" },
  { property: "og:url", content: `${SITE}/privacy` },
  { property: "og:title", content: TITLE },
  { property: "og:description", content: DESCRIPTION },
  { property: "og:image", content: `${SITE}/og-image.png` },
];

export const links = () => [
  ...FONT_LINKS,
  { rel: "stylesheet", href: siteCss },
  { rel: "stylesheet", href: privacyCss },
];

// The short version. Each point is covered in full below.
const GLANCE = [
  ["Reads, never changes", "The app reads your products and stock to power search. It doesn't edit them."],
  ["No shopper personal data", "No names, emails, addresses, orders or payment details."],
  ["Never sold", "Store data isn't sold or shared for advertising."],
  ["Deleted after uninstall", "Removed when Shopify asks us to, about 48 hours after uninstall."],
];

const SECTIONS = [
  {
    id: "introduction",
    title: "1. Introduction",
    body: (
      <p>
        This Privacy Policy explains how AppUnik (“we”, “us”, or “our”)
        collects, uses, and protects information when you install and use
        the Shopify app <b>Askmerce</b>. The app improves product search on
        a merchant&apos;s storefront, so shoppers can search the way they
        talk — with typos, everyday words, or budgets — and see the right
        products.
      </p>
    ),
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    body: (
      <>
        <p>
          To provide this functionality, the app accesses the following
          information through the Shopify Admin API and the storefront:
        </p>
        <ul>
          <li>Store name and store domain, collected during installation to connect the app to your store</li>
          <li>Product catalog information, including titles, descriptions, prices, tags, images, variants, and inventory levels</li>
          <li>Search settings created by the merchant in the app, such as goals, rules (boost, demote, exclude), and search questions</li>
          <li>Search text that shoppers type into the store&apos;s search box</li>
        </ul>
        <p>
          We do not collect shopper names, email addresses, phone numbers,
          addresses, order details, or payment information. Search text is
          processed without being linked to any individual shopper.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "3. How We Use Your Information",
    body: (
      <>
        <ul>
          <li>Understand shoppers&apos; search text and show the most relevant products</li>
          <li>Apply the merchant&apos;s goals, rules, and search questions to search results</li>
          <li>Keep the product catalog in sync with the store when products or inventory change</li>
          <li>Maintain app functionality, diagnose issues, and improve performance</li>
          <li>Provide customer support and respond to inquiries</li>
          <li>Comply with legal obligations, including data subject requests under applicable privacy laws</li>
        </ul>
        <p>
          We do not sell, rent, or share customer or store data for
          advertising or marketing purposes.
        </p>
      </>
    ),
  },
  {
    id: "third-party-services",
    title: "4. Third-Party Services",
    body: (
      <>
        <p>
          We use a cloud hosting provider to run the app&apos;s servers and an
          AI service to understand the meaning of shoppers&apos; search text
          and match it to products. These providers process data only to
          deliver the app&apos;s search functionality. Data from the app and
          from your store is not shared with advertising or analytics
          services.
        </p>
        <p>
          On our website (askmerce.space) we use Microsoft Clarity and Google
          Analytics (loaded through Google Tag Manager) to understand how
          visitors use the site, such as pages viewed, clicks, and scrolling,
          so we can improve it. These tools only run if you accept cookies in
          the banner on our website; they then use cookies and collect this
          usage data on Microsoft&apos;s and Google&apos;s behalf. Advertising
          features are turned off. You can change your choice at any time
          with{" "}
          <button type="button" className="pp-linkbtn" data-cookie-settings>
            Cookie settings
          </button>
          . These tools are not used inside the app or on merchants&apos;
          stores. See the{" "}
          <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">
            Microsoft Privacy Statement
          </a>{" "}
          and the{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google Privacy Policy
          </a>{" "}
          for details.
        </p>
      </>
    ),
  },
  {
    id: "storage-and-security",
    title: "5. Data Storage and Security",
    body: (
      <p>
        The app stores the store&apos;s product catalog, the merchant&apos;s
        search settings, and a search index built from the catalog, along
        with the minimum session and authentication data required to keep
        the app connected to your store. AI search answers may be cached
        for up to 24 hours to speed up repeated searches. All data is
        stored on secured servers using industry-standard practices.
      </p>
    ),
  },
  {
    id: "data-retention",
    title: "6. Data Retention",
    body: (
      <p>
        Store data is retained only while the app remains installed. When
        the app is uninstalled, session and authentication data is deleted
        immediately, and the product catalog, search settings, and search
        index are deleted when Shopify sends the shop data redaction
        request (about 48 hours after uninstall).
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "7. Your Rights",
    body: (
      <p>
        Depending on your location, you may have rights to access, correct,
        or delete your data, withdraw consent, or file a complaint with a
        data protection authority. In compliance with Shopify&apos;s
        mandatory requirements, the app supports customer data request,
        customer data redaction, and shop data redaction webhooks.
      </p>
    ),
  },
  {
    id: "changes",
    title: "8. Changes to This Policy",
    body: (
      <p>
        We may update this Privacy Policy from time to time. Any
        significant changes will be communicated through the app or via
        email.
      </p>
    ),
  },
  {
    id: "contact",
    title: "9. Contact Information",
    body: (
      <p>
        If you have any questions or requests regarding this Privacy
        Policy, please contact us at{" "}
        <a href={`mailto:${EMAIL}`}><b>{EMAIL}</b></a>.
      </p>
    ),
  },
];

// Highlights the section being read in the side list.
function useActiveSection() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-110px 0px -60% 0px" },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return active;
}

export default function Privacy() {
  const active = useActiveSection();

  return (
    <SiteChrome bleed>
      <main>
        <PageHero
          className="pp-hero"
          word="privacy"
          crumb="Privacy policy"
          title="Privacy Policy"
          lead="In short: Askmerce reads your products to power search. It doesn't collect shoppers' personal details, and we never sell data."
        >
          <dl className="pp-meta">
            <div><dt>Effective date</dt><dd>30/11/2026</dd></div>
            <div><dt>App</dt><dd>Askmerce</dd></div>
            <div><dt>Company</dt><dd>AppUnik</dd></div>
            <div><dt>Contact</dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          </dl>
        </PageHero>

        <div className="site-wrap">
          <section className="pp-glance" aria-label="At a glance">
            {GLANCE.map(([title, text], i) => (
              <div key={title} className="pp-glance-card reveal" style={{ "--d": `${i * 0.08}s` }}>
                <span className="pp-tick" aria-hidden="true" />
                <b>{title}</b>
                <span>{text}</span>
              </div>
            ))}
          </section>

          <div className="pp-layout">
            <nav className="pp-toc" aria-label="On this page">
              <b>On this page</b>
              {SECTIONS.map(({ id, title }) => (
                <a key={id} href={`#${id}`} className={active === id ? "on" : undefined} aria-current={active === id ? "true" : undefined}>
                  {title}
                </a>
              ))}
            </nav>

            <article className="pp-doc">
              {SECTIONS.map(({ id, title, body }) => (
                <section key={id} id={id} className="pp-sec">
                  <h2>{title}</h2>
                  {body}
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>
    </SiteChrome>
  );
}
