import { Link } from "react-router";

import logo from "../../assets/askmerce-icon.png";
import { CookieConsent } from "../../components/CookieConsent";
import { ThemeScript, ThemeToggle } from "../../components/theme/Theme";
import privacyCss from "./privacy.css?url";

// Public privacy policy (askmerce.space/privacy), linked from the
// landing page footer and used as the App Store listing's policy URL.
const SITE = "https://askmerce.space";
const EMAIL = "support@appunik.com";

export const meta = () => [
  { title: "Privacy Policy — Askmerce" },
  {
    name: "description",
    content: "How Askmerce by AppUnik collects, uses and protects information.",
  },
  { tagName: "link", rel: "canonical", href: `${SITE}/privacy` },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "Askmerce" },
  { property: "og:url", content: `${SITE}/privacy` },
  { property: "og:title", content: "Privacy Policy — Askmerce" },
  { property: "og:image", content: `${SITE}/og-image.png` },
];

export const links = () => [{ rel: "stylesheet", href: privacyCss }];

export default function Privacy() {

  return (
    <div className="privacy-page">
      <ThemeScript />
      <header className="pp-top">
        <div>
          <Link className="pp-brand" to="/">
            <img src={logo} alt="Askmerce logo" />
            askmerce
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main>
        <h1>Privacy Policy</h1>
        <div className="pp-meta">
          <p><b>Effective Date:</b> 30/11/2026</p>
          <p><b>App Name:</b> Askmerce</p>
          <p><b>Company Name:</b> AppUnik</p>
          <p><b>Contact Email:</b> {EMAIL}</p>
        </div>
        <hr />

        <h2>1. Introduction</h2>
        <p>
          This Privacy Policy explains how AppUnik (“we”, “us”, or “our”)
          collects, uses, and protects information when you install and use
          the Shopify app <b>Askmerce</b>. The app improves product search on
          a merchant&apos;s storefront, so shoppers can search the way they
          talk — with typos, everyday words, or budgets — and see the right
          products.
        </p>

        <h2>2. Information We Collect</h2>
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

        <h2>3. How We Use Your Information</h2>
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

        <h2>4. Third-Party Services</h2>
        <p>
          We use a cloud hosting provider to run the app&apos;s servers and an
          AI service to understand the meaning of shoppers&apos; search text
          and match it to products. These providers process data only to
          deliver the app&apos;s search functionality. Data from the app and
          from your store is not shared with advertising or analytics
          services.
        </p>
        <p>
          On our website (askmerce.space) we use Microsoft Clarity to
          understand how visitors use the site, such as pages viewed,
          clicks, and scrolling, so we can improve it. Clarity only runs if
          you accept cookies in the banner on our website; it then uses
          cookies and collects this usage data on Microsoft&apos;s behalf.
          You can change your choice at any time with{" "}
          <button type="button" className="pp-linkbtn" data-cookie-settings>
            Cookie settings
          </button>
          . Clarity is not used inside the app or on merchants&apos; stores.
          See the{" "}
          <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer">
            Microsoft Privacy Statement
          </a>{" "}
          for details.
        </p>

        <h2>5. Data Storage and Security</h2>
        <p>
          The app stores the store&apos;s product catalog, the merchant&apos;s
          search settings, and a search index built from the catalog, along
          with the minimum session and authentication data required to keep
          the app connected to your store. AI search answers may be cached
          for up to 24 hours to speed up repeated searches. All data is
          stored on secured servers using industry-standard practices.
        </p>

        <h2>6. Data Retention</h2>
        <p>
          Store data is retained only while the app remains installed. When
          the app is uninstalled, session and authentication data is deleted
          immediately, and the product catalog, search settings, and search
          index are deleted when Shopify sends the shop data redaction
          request (about 48 hours after uninstall).
        </p>

        <h2>7. Your Rights</h2>
        <p>
          Depending on your location, you may have rights to access, correct,
          or delete your data, withdraw consent, or file a complaint with a
          data protection authority. In compliance with Shopify&apos;s
          mandatory requirements, the app supports customer data request,
          customer data redaction, and shop data redaction webhooks.
        </p>

        <h2>8. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Any
          significant changes will be communicated through the app or via
          email.
        </p>

        <h2>9. Contact Information</h2>
        <p>
          If you have any questions or requests regarding this Privacy
          Policy, please contact us at{" "}
          <a href={`mailto:${EMAIL}`}><b>{EMAIL}</b></a>.
        </p>
      </main>
      <CookieConsent />
    </div>
  );
}
