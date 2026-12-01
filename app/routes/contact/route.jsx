import { useEffect, useRef, useState } from "react";
import { Form, Link, data, useActionData, useNavigation } from "react-router";

import { CONTACT_EMAIL, FONT_LINKS, SITE, SiteChrome } from "../../components/site/SiteChrome";
import siteCss from "../../components/site/site.css?url";
import { mailConfigured, sendContactConfirmation, sendContactToTeam } from "../../utils/mailer.server";
import contactCss from "./contact.css?url";

// Public contact page: askmerce.space/contact. Messages are emailed
// to krusha@try.askmerce.space and the visitor gets a short
// confirmation. Spam protection: hidden "website" field, minimum
// fill time, and a per-visitor limit.
const TITLE = "Contact — Askmerce";
const DESCRIPTION =
  "Questions, feedback or need help with Askmerce on your Shopify store? Send us a message and we'll get back to you.";

const TOPICS = {
  support: "Support",
  partnership: "Partnership",
  feedback: "Feedback",
  privacy: "Privacy request",
};

const LIMIT = { max: 5, windowMs: 60 * 60 * 1000 };
const MIN_FILL_MS = 3000;
const sent = new Map(); // ip -> [timestamps]

function allowed(ip) {
  const now = Date.now();
  const recent = (sent.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);

  if (recent.length >= LIMIT.max) {
    sent.set(ip, recent);
    return false;
  }

  recent.push(now);
  sent.set(ip, recent);

  if (sent.size > 5000) {
    sent.clear(); // keep memory bounded
  }

  return true;
}

const clientIp = (request) =>
  String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

function validate(form) {
  const values = {
    name: String(form.get("name") || "").trim().slice(0, 100),
    email: String(form.get("email") || "").trim().slice(0, 200),
    store: String(form.get("store") || "").trim().slice(0, 200),
    topic: String(form.get("topic") || ""),
    message: String(form.get("message") || "").trim().slice(0, 5000),
    consent: form.get("consent") === "on",
  };

  const errors = {};

  if (values.name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(values.email)) errors.email = "Please enter a valid email address.";
  if (!TOPICS[values.topic]) errors.topic = "Please choose a topic.";
  if (values.message.length < 10) errors.message = "Please write a little more (at least 10 characters).";
  if (!values.consent) errors.consent = "Please agree so we can reply to you.";

  return { values, errors };
}

export const action = async ({ request }) => {
  const form = await request.formData();

  // Bots fill the hidden field, or submit instantly. Pretend it
  // worked so they don't retry.
  const startedAt = Number(form.get("started_at")) || 0;
  if (form.get("website") || Date.now() - startedAt < MIN_FILL_MS) {
    return { ok: true };
  }

  const { values, errors } = validate(form);

  if (Object.keys(errors).length) {
    return data({ ok: false, errors, values }, { status: 400 });
  }

  if (!allowed(clientIp(request))) {
    return data(
      { ok: false, values, formError: `Too many messages. Please try again later or email ${CONTACT_EMAIL}.` },
      { status: 429 },
    );
  }

  if (!mailConfigured()) {
    console.error("[CONTACT] SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS)");
    return data(
      { ok: false, values, formError: `Sorry, the form isn't working right now. Please email us at ${CONTACT_EMAIL}.` },
      { status: 503 },
    );
  }

  const message = { ...values, topicLabel: TOPICS[values.topic] };

  try {
    await sendContactToTeam(message);
  } catch (error) {
    console.error("[CONTACT] Sending to the team failed:", error.message);
    return data(
      { ok: false, values, formError: `Sorry, your message couldn't be sent. Please email us at ${CONTACT_EMAIL}.` },
      { status: 502 },
    );
  }

  // The team has the message; the confirmation is a courtesy, so
  // it's sent in the background and the visitor doesn't wait.
  sendContactConfirmation(message).catch((error) => {
    console.warn("[CONTACT] Confirmation email failed:", error.message);
  });

  return { ok: true };
};

export const meta = () => [
  { title: TITLE },
  { name: "description", content: DESCRIPTION },
  { tagName: "link", rel: "canonical", href: `${SITE}/contact` },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "Askmerce" },
  { property: "og:url", content: `${SITE}/contact` },
  { property: "og:title", content: TITLE },
  { property: "og:description", content: DESCRIPTION },
  { property: "og:image", content: `${SITE}/og-image.png` },
  { name: "twitter:card", content: "summary_large_image" },
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: TITLE,
      url: `${SITE}/contact`,
      description: DESCRIPTION,
      mainEntity: {
        "@type": "Organization",
        name: "AppUnik",
        url: `${SITE}/`,
        email: CONTACT_EMAIL,
        contactPoint: [
          { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL, availableLanguage: ["English"] },
        ],
      },
    },
  },
];

export const links = () => [
  ...FONT_LINKS,
  { rel: "stylesheet", href: siteCss },
  { rel: "stylesheet", href: contactCss },
];

const CARDS = [
  { icon: "🛠", title: "Support", text: "Help with setup, search results or your account." },
  { icon: "🤝", title: "Partnerships", text: "Agencies, theme developers and partners." },
  { icon: "💬", title: "Feedback", text: "Ideas to make Askmerce better? We read everything." },
];

// eslint-disable-next-line react/prop-types
function Field({ id, label, error, children, hint }) {
  return (
    <div className={`ct-field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <small className="ct-hint">{hint}</small>}
      {error && <small className="ct-error" id={`${id}-error`}>{error}</small>}
    </div>
  );
}

export default function Contact() {
  const result = useActionData();
  const navigation = useNavigation();
  const sending = navigation.state === "submitting";
  const [startedAt, setStartedAt] = useState("");
  const formRef = useRef(null);

  // Time the form was shown (for the minimum fill time).
  useEffect(() => setStartedAt(String(Date.now())), []);

  useEffect(() => {
    if (result?.ok) formRef.current?.reset();
  }, [result]);

  const errors = result?.errors || {};
  const values = result?.values || {};
  const err = (name) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `ct-${name}-error` } : {});

  return (
    <SiteChrome>
      <main className="site-wrap">
        <nav className="site-crumbs" aria-label="Breadcrumb">
          <Link to="/">Askmerce</Link> / <span>Contact</span>
        </nav>

        <section className="site-hero">
          <p className="site-eyebrow">Contact</p>
          <h1>
            Talk <span>to us.</span>
          </h1>
          <p className="site-lead">
            Questions, feedback or need help with your store? We&apos;re here for you.
          </p>
        </section>

        <div className="ct-cards">
          {CARDS.map((card) => (
            <div key={card.title} className="ct-card">
              <span className="ct-icon" aria-hidden="true">{card.icon}</span>
              <h2>{card.title}</h2>
              <p>{card.text}</p>
            </div>
          ))}
        </div>

        <div className="ct-layout">
          <section className="ct-form-box" aria-labelledby="ct-form-title">
            <h2 id="ct-form-title">Send us a message</h2>

            {result?.ok ? (
              <div className="ct-success" role="status">
                <h3>Thanks — your message is on its way!</h3>
                <p>We&apos;ve sent a confirmation to your email and will reply within 1 business day.</p>
              </div>
            ) : (
              <Form method="post" ref={formRef} className="ct-form" noValidate>
                {result?.formError && <p className="ct-form-error" role="alert">{result.formError}</p>}

                <div className="ct-row">
                  <Field id="ct-name" label="Name" error={errors.name}>
                    <input id="ct-name" name="name" autoComplete="name" maxLength={100} defaultValue={values.name} required {...err("name")} />
                  </Field>
                  <Field id="ct-email" label="Email" error={errors.email}>
                    <input id="ct-email" name="email" type="email" autoComplete="email" maxLength={200} defaultValue={values.email} required {...err("email")} />
                  </Field>
                </div>

                <div className="ct-row">
                  <Field id="ct-store" label="Store URL (optional)" hint="e.g. yourstore.myshopify.com">
                    <input id="ct-store" name="store" autoComplete="url" maxLength={200} defaultValue={values.store} />
                  </Field>
                  <Field id="ct-topic" label="Topic" error={errors.topic}>
                    <select id="ct-topic" name="topic" defaultValue={values.topic || ""} required {...err("topic")}>
                      <option value="" disabled>Choose a topic</option>
                      {Object.entries(TOPICS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field id="ct-message" label="Message" error={errors.message}>
                  <textarea id="ct-message" name="message" rows={6} maxLength={5000} defaultValue={values.message} required {...err("message")} />
                </Field>

                <div className={`ct-consent${errors.consent ? " has-error" : ""}`}>
                  <input id="ct-consent" name="consent" type="checkbox" defaultChecked={values.consent} {...err("consent")} />
                  <label htmlFor="ct-consent">
                    I agree to be contacted about my request. See our <Link to="/privacy">privacy policy</Link>.
                  </label>
                  {errors.consent && <small className="ct-error" id="ct-consent-error">{errors.consent}</small>}
                </div>

                {/* Spam protection: people never see or fill these. */}
                <div className="ct-hp" aria-hidden="true">
                  <label htmlFor="ct-website">Website</label>
                  <input id="ct-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <input type="hidden" name="started_at" value={startedAt} />

                <button type="submit" className="site-btn site-btn-lime ct-submit" disabled={sending}>
                  {sending ? "Sending…" : "Send message"}
                </button>
              </Form>
            )}
          </section>

          <aside className="ct-side">
            <div className="ct-side-box">
              <h2>Email us directly</h2>
              <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
              <p className="ct-muted">We reply within 1 business day.</p>
            </div>
            <div className="ct-side-box">
              <h2>Already using Askmerce?</h2>
              <p className="ct-muted">Open Askmerce from your Shopify admin under <b>Apps</b> to manage search, Goals &amp; rules and Search questions.</p>
            </div>
            <div className="ct-side-box">
              <h2>Company</h2>
              <p className="ct-muted">Askmerce is made by AppUnik.</p>
            </div>
          </aside>
        </div>
      </main>
    </SiteChrome>
  );
}
