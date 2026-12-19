import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { getDb } from "@/lib/db";
import { canAlert } from "@/lib/email";
import type { MessageDoc } from "@/lib/inbox";
import { updateMessage } from "@/app/admin/inbox-actions";

export const metadata: Metadata = { title: "Messages · Admin", robots: { index: false, follow: false } };

export default function MessagesPage() {
  return (
    <AdminShell tab="messages" title="Messages">
      <List />
    </AdminShell>
  );
}

function Btn({ id, action, label, danger }: { id: string; action: string; label: string; danger?: boolean }) {
  return (
    <form action={updateMessage}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <button
        className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
          danger ? "border border-[#f3a8a8]/50 text-[#f3a8a8] hover:bg-[#f3a8a8]/10" : "border border-line text-muted hover:border-feather hover:text-starlight"
        }`}
      >
        {label}
      </button>
    </form>
  );
}

async function List() {
  const db = await getDb();
  const msgs = db ? await db.collection<MessageDoc>("messages").find({}).sort({ createdAt: -1 }).limit(300).toArray() : [];
  const unread = msgs.filter((m) => !m.read).length;
  return (
    <>
      <p className="mt-6 max-w-[65ch] text-sm leading-relaxed text-muted">
        From the contact form on the home page. {unread} unread of {msgs.length}.{" "}
        {canAlert()
          ? "Each new message is also emailed to you; reply to that email to answer."
          : "Email alerts are off until RESEND_API_KEY is set in Vercel; messages still arrive here."}
      </p>
      {msgs.length === 0 ? (
        <p className="mt-10 text-muted">No messages yet.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {msgs.map((m) => {
            const id = m._id.toHexString();
            return (
              <li key={id} className={`rounded-2xl border p-5 ${m.read ? "border-line" : "border-feather/60 bg-night-raised/40"}`}>
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                  {!m.read && <span className="rounded-full bg-feather-deep px-2 py-0.5 text-xs font-medium text-starlight">New</span>}
                  <span className="font-medium text-starlight">{m.name}</span>
                  <a href={`mailto:${m.email}`} className="text-feather-soft hover:underline">
                    {m.email}
                  </a>
                  <span className="text-dim">{m.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC</span>
                </p>
                <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-starlight/90" dir="auto">
                  {m.message}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}
                    className="rounded-full bg-feather-deep px-3.5 py-1.5 text-sm text-starlight transition-colors hover:bg-feather"
                  >
                    Reply
                  </a>
                  <Btn id={id} action={m.read ? "unread" : "read"} label={m.read ? "Mark unread" : "Mark read"} />
                  <Btn id={id} action="delete" label="Delete" danger />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
