import "server-only";
import { sendEmail, type Mail } from "@/lib/email";
import { SITE } from "@/lib/site";
import type { SubscriberDoc } from "@/lib/inbox";

/* Emails to subscribers. Kept out of the "use server" files so visitors can never call them directly. */

export function unsubscribeLink(token: string) {
  return `${SITE.url}/subscribe/unsubscribe?t=${token}`;
}

export async function confirmationMail(s: Pick<SubscriberDoc, "email" | "token">) {
  const link = `${SITE.url}/subscribe/confirm?t=${s.token}`;
  return sendEmail({
    to: s.email,
    subject: "Confirm your subscription to Hozaifa's notes",
    text: `Hi,\n\nSomeone (hopefully you) asked to get new notes from ${SITE.url} by email.\n\nConfirm here: ${link}\n\nIf it wasn't you, ignore this email and nothing will happen.\n\nHozaifa`,
  });
}


/** The email for a new note, one per subscriber (each with its own unsubscribe link). */
export function noteMail(s: Pick<SubscriberDoc, "email" | "token">, note: { title: string; summary: string; slug: string }): Mail {
  const url = `${SITE.url}/notes/${note.slug}`;
  const unsub = unsubscribeLink(s.token);
  return {
    to: s.email,
    subject: note.title,
    text: `${note.title}\n\n${note.summary}\n\nRead it: ${url}\n\n—\nYou get this because you subscribed to new notes from ${SITE.url}.\nUnsubscribe: ${unsub}`,
    headers: { "List-Unsubscribe": `<${unsub}>` },
  };
}
