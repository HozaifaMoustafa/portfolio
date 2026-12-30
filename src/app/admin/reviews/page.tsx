import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { getDb } from "@/lib/db";
import type { ReviewDoc } from "@/lib/reviews-db";
import { SITE } from "@/lib/site";
import { updateReview } from "./actions";

export const metadata: Metadata = { title: "Reviews · Admin", robots: { index: false, follow: false } };

export default function ReviewsPage() {
  return (
    <AdminShell tab="reviews" title="Reviews">
      <List />
    </AdminShell>
  );
}

const LOOK = {
  publish: "bg-feather-deep text-on-accent hover:bg-feather",
  hide: "border border-line text-muted hover:border-feather hover:text-starlight",
  delete: "border border-alert/50 text-alert hover:bg-alert/10",
};

function Btn({ id, action, label }: { id: string; action: keyof typeof LOOK; label: string }) {
  return (
    <form action={updateReview}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <button className={`min-h-11 rounded-full px-4 text-sm transition-colors ${LOOK[action]}`}>{label}</button>
    </form>
  );
}

async function List() {
  const db = await getDb();
  const all = db ? await db.collection<ReviewDoc>("reviews").find({}).sort({ status: 1, createdAt: -1 }).limit(300).toArray() : [];
  const waiting = all.filter((r) => r.status === "pending").length;
  return (
    <>
      <p className="mt-6 max-w-[65ch] text-sm leading-relaxed text-muted">
        Send this link to anyone: <span className="select-all font-medium text-starlight">{SITE.url}/recommend</span>. Their words show on the home page only after you press Publish. {waiting} waiting of {all.length}.
      </p>
      {all.length === 0 ? (
        <p className="mt-10 text-muted">No reviews yet.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {all.map((r) => {
            const id = r._id.toHexString();
            const live = r.status === "published";
            return (
              <li key={id} className={`rounded-2xl border p-5 ${live ? "border-line" : "border-feather/60 bg-night-raised/40"}`}>
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                  <span className="font-medium text-starlight">{r.name}</span>
                  <span className="text-muted">
                    <bdi>{r.role}</bdi>
                    {r.org && <> · <bdi>{r.org}</bdi></>} · {r.relation}
                    {r.context && <> · <bdi>{r.context}</bdi></>}
                  </span>
                  <span className="text-dim">{live ? "On the site" : "Waiting for you"} · {r.createdAt.toISOString().slice(0, 10)}</span>
                </p>
                <p className="mt-3 whitespace-pre-wrap break-words text-base leading-relaxed text-starlight/90" dir="auto">
                  {r.quote}
                </p>
                <p className="mt-3 flex flex-wrap gap-x-4 text-sm">
                  <a href={`mailto:${r.email}`} className="text-feather-soft hover:underline">
                    {r.email}
                  </a>
                  {r.linkedin && (
                    <a href={r.linkedin} target="_blank" rel="noreferrer" className="text-feather-soft hover:underline">
                      LinkedIn <span aria-hidden>↗</span>
                    </a>
                  )}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {live ? <Btn id={id} action="hide" label="Take off the site" /> : <Btn id={id} action="publish" label="Publish" />}
                  <Btn id={id} action="delete" label="Delete" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
