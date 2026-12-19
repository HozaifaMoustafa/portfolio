import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { getDb } from "@/lib/db";
import { canMailSubscribers } from "@/lib/email";
import type { SubscriberDoc } from "@/lib/inbox";
import { deleteSubscriber, invitePending } from "@/app/admin/inbox-actions";

export const metadata: Metadata = { title: "Subscribers · Admin", robots: { index: false, follow: false } };

export default function SubscribersPage() {
  return (
    <AdminShell tab="subscribers" title="Subscribers">
      <List />
    </AdminShell>
  );
}

async function List() {
  const db = await getDb();
  const subs = db
    ? await db.collection<SubscriberDoc>("subscribers").find({}, { projection: { token: 0 } }).sort({ createdAt: -1 }).limit(1000).toArray()
    : [];
  const confirmed = subs.filter((s) => s.status === "confirmed").length;
  const waiting = subs.filter((s) => s.status === "pending" && !s.invitedAt).length;
  const canMail = canMailSubscribers();
  return (
    <>
      <p className="mt-6 max-w-[65ch] text-sm leading-relaxed text-muted">
        People who signed up for new notes on the notes pages. <strong className="text-starlight">{confirmed}</strong> confirmed,{" "}
        {subs.length - confirmed} waiting to confirm.
      </p>
      {canMail ? (
        waiting > 0 && (
          <form action={invitePending} className="mt-5">
            <button className="rounded-full bg-feather-deep px-5 py-2.5 text-sm font-medium text-starlight transition-colors hover:bg-feather">
              Send the confirmation email to {waiting} {waiting === 1 ? "person" : "people"}
            </button>
          </form>
        )
      ) : (
        <p className="mt-5 max-w-[65ch] rounded-xl border border-line bg-night-raised/40 px-4 py-3 text-sm leading-relaxed text-muted">
          Emails to subscribers are off until a domain is verified in Resend and{" "}
          <code className="font-mono text-feather-soft">EMAIL_FROM</code> is set in Vercel (e.g. <code className="font-mono">Hozaifa Moustafa &lt;notes@yourdomain&gt;</code>
          ). Sign-ups wait here as pending; then a button appears to send each one the confirmation email.
        </p>
      )}
      {subs.length === 0 ? (
        <p className="mt-10 text-muted">No sign-ups yet.</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th scope="col" className="py-2 pr-4 font-medium">Email</th>
                <th scope="col" className="py-2 pr-4 font-medium">Status</th>
                <th scope="col" className="py-2 pr-4 font-medium">Signed up</th>
                <th scope="col" className="py-2 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s._id.toHexString()} className="border-b border-line/60">
                  <td className="py-2.5 pr-4 text-starlight">{s.email}</td>
                  <td className="py-2.5 pr-4 text-muted">
                    {s.status === "confirmed" ? "Confirmed" : s.invitedAt ? "Email sent, not confirmed" : "Waiting for email"}
                  </td>
                  <td className="py-2.5 pr-4 text-dim">{s.createdAt.toISOString().slice(0, 10)}</td>
                  <td className="py-2.5 text-right">
                    <form action={deleteSubscriber}>
                      <input type="hidden" name="id" value={s._id.toHexString()} />
                      <button className="text-sm text-[#f3a8a8] hover:underline">Remove</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
