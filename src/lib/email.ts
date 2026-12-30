import "server-only";
import { SITE } from "@/lib/site";

/*
 * Email through Resend (https://resend.com), called with fetch, no SDK.
 *
 * - RESEND_API_KEY: turns email on. Without it nothing is sent; forms still save to MongoDB and show in /admin.
 * - EMAIL_FROM: a sender on a domain verified in Resend, e.g. "Hozaifa Moustafa <notes@example.com>".
 *   Until it is set, mail goes from Resend's test sender, which can only reach the Resend account's own
 *   address. So alerts to Hozaifa work, but emails to subscribers stay off.
 * - ALERT_EMAIL: where alerts go. Defaults to the site email (the Resend account address).
 * - RESEND_API_URL: only for local tests against a mock server.
 */

const API = process.env.RESEND_API_URL ?? "https://api.resend.com";
const TEST_SENDER = "Hozaifa's site <onboarding@resend.dev>";

export type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string; headers?: Record<string, string> };

/** Alerts to Hozaifa can be sent. */
export function canAlert(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/** Emails to other people (subscribers) can be sent: needs a verified sender domain. */
export function canMailSubscribers(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function body(m: Mail) {
  return {
    from: process.env.EMAIL_FROM || TEST_SENDER,
    to: [m.to],
    subject: m.subject,
    text: m.text,
    ...(m.html ? { html: m.html } : {}),
    // The domain sends mail but has no inbox, so answers go to Hozaifa's own address.
    reply_to: m.replyTo ?? SITE.email,
    ...(m.headers ? { headers: m.headers } : {}),
  };
}

async function post(path: string, payload: unknown): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`Resend ${path} answered ${res.status}`);
    return res.ok;
  } catch (err) {
    console.error(`Resend ${path} failed`, err instanceof Error ? err.message : err);
    return false;
  }
}

/** Sends one email. Returns false (never throws) when email is off or the send fails. */
export async function sendEmail(m: Mail): Promise<boolean> {
  return post("/emails", body(m));
}

/** Sends up to 100 emails per request. Returns how many were accepted. */
export async function sendBatch(mails: Mail[]): Promise<number> {
  let sent = 0;
  for (let i = 0; i < mails.length; i += 100) {
    const chunk = mails.slice(i, i + 100);
    if (await post("/emails/batch", chunk.map(body))) sent += chunk.length;
  }
  return sent;
}

/** An alert to Hozaifa. Fire and forget: a failed alert never fails the visitor's action. */
export async function alertHozaifa(subject: string, text: string, replyTo?: string): Promise<boolean> {
  if (!canAlert()) return false;
  return sendEmail({ to: process.env.ALERT_EMAIL || SITE.email, subject, text, replyTo });
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
