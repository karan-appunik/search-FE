import nodemailer from "nodemailer";

// =========================================================
// EMAIL (server-side only) — the contact form
// =========================================================
//
// Sends through the SMTP account of krusha@try.askmerce.space.
// Settings come only from the server's environment:
//   SMTP_HOST, SMTP_PORT (587), SMTP_SECURE ("true" for 465),
//   SMTP_USER, SMTP_PASS
//   CONTACT_TO   (default krusha@try.askmerce.space)
//   CONTACT_FROM (default "Askmerce <krusha@try.askmerce.space>")
// =========================================================

const DEFAULT_ADDRESS = "krusha@try.askmerce.space";

let transport = null;

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT) || 587;

    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE === "true" || port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
  }

  return transport;
}

const contactTo = () => process.env.CONTACT_TO || DEFAULT_ADDRESS;
const contactFrom = () => process.env.CONTACT_FROM || `Askmerce <${DEFAULT_ADDRESS}>`;

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

// Message to the team; "Reply" goes straight to the visitor.
export async function sendContactToTeam({ name, email, store, topicLabel, message }) {
  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Store: ${store || "—"}`,
    `Topic: ${topicLabel}`,
    "",
    message,
  ];

  await getTransport().sendMail({
    from: contactFrom(),
    to: contactTo(),
    replyTo: { name, address: email },
    subject: `[Askmerce contact] ${topicLabel} — ${name}`,
    text: lines.join("\n"),
    html: `
      <table style="font:14px/1.5 Arial,sans-serif;border-collapse:collapse">
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Name</td><td>${escapeHtml(name)}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Email</td><td>${escapeHtml(email)}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Store</td><td>${escapeHtml(store || "—")}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Topic</td><td>${escapeHtml(topicLabel)}</td></tr>
      </table>
      <p style="font:14px/1.6 Arial,sans-serif;white-space:pre-wrap">${escapeHtml(message)}</p>
    `,
  });
}

// Short confirmation to the visitor. It deliberately doesn't repeat
// their message, so the form can't be used to send other people
// someone else's text.
export async function sendContactConfirmation({ name, email }) {
  const first = String(name).split(/\s+/)[0] || "there";

  await getTransport().sendMail({
    from: contactFrom(),
    to: { name, address: email },
    replyTo: contactTo(),
    subject: "We got your message — Askmerce",
    text:
      `Hi ${first},\n\n` +
      "Thanks for contacting Askmerce. We've received your message and will reply within 1 business day.\n\n" +
      "If you need to add anything, just reply to this email.\n\n" +
      "— The Askmerce team\nhttps://askmerce.space",
    html: `
      <div style="font:15px/1.6 Arial,sans-serif;color:#0f172a;max-width:520px">
        <p>Hi ${escapeHtml(first)},</p>
        <p>Thanks for contacting <b>Askmerce</b>. We've received your message and will reply within 1 business day.</p>
        <p>If you need to add anything, just reply to this email.</p>
        <p>— The Askmerce team<br><a href="https://askmerce.space" style="color:#5b7a00">askmerce.space</a></p>
      </div>
    `,
  });
}
