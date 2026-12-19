import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/admin/LoginForm";
import { getDb, hasDb } from "@/lib/db";
import { adminEnabled, isAdmin } from "@/lib/admin-auth";
import { creditNames, detectEmbed, type Status, type SubmissionDoc } from "@/lib/showcase-db";
import { logout, review } from "./actions";

/* Hozaifa's private review page for student showcase submissions. Not linked anywhere, never indexed. */

export const metadata: Metadata = { title: "Review", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <main id="main" className="min-h-screen bg-night px-[max(5vw,16px)] py-16">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-serif text-4xl font-semibold tracking-tight">Showcase review</h1>
          <Link href="/showcase" className="text-sm text-muted hover:text-starlight">
            Public showcase <span aria-hidden>↗</span>
          </Link>
        </div>
        <Suspense fallback={<p className="mt-8 text-muted">Loading…</p>}>
          <Gate />
        </Suspense>
      </div>
    </main>
  );
}

async function Gate() {
  if (!hasDb() || !adminEnabled()) {
    return (
      <p className="mt-8 max-w-[60ch] text-muted">
        Not set up yet. Add <code className="font-mono text-feather-soft">MONGODB_URI</code> and{" "}
        <code className="font-mono text-feather-soft">ADMIN_PASSWORD</code> in Vercel → Settings → Environment Variables, then
        redeploy.
      </p>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;
  return <Queue />;
}

const SECTIONS: { status: Status; title: string }[] = [
  { status: "pending", title: "Waiting for review" },
  { status: "approved", title: "Live on the showcase" },
  { status: "rejected", title: "Rejected" },
];

async function Queue() {
  const db = await getDb();
  const docs = db
    ? await db.collection<SubmissionDoc>("submissions").find({}).sort({ createdAt: -1 }).limit(300).toArray()
    : [];
  return (
    <>
      <form action={logout} className="mt-3">
        <button className="text-sm text-dim underline-offset-4 hover:text-starlight hover:underline">Log out</button>
      </form>
      {SECTIONS.map((s) => {
        const list = docs.filter((d) => d.status === s.status);
        return (
          <section key={s.status} className="mt-12" aria-labelledby={`h-${s.status}`}>
            <h2 id={`h-${s.status}`} className="font-serif text-2xl font-semibold tracking-tight">
              {s.title} <span className="font-mono text-base text-dim">{list.length}</span>
            </h2>
            {list.length === 0 ? (
              <p className="mt-4 text-sm text-dim">Nothing here.</p>
            ) : (
              <ul className="mt-5 grid gap-5">
                {list.map((d) => (
                  <Card key={d._id.toHexString()} d={d} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}

function Btn({ id, action, children, tone = "plain" }: { id: string; action: string; children: string; tone?: "go" | "plain" | "danger" }) {
  const cls =
    tone === "go"
      ? "bg-feather-deep text-starlight hover:bg-feather"
      : tone === "danger"
        ? "border border-[#f3a8a8]/50 text-[#f3a8a8] hover:bg-[#f3a8a8]/10"
        : "border border-line text-muted hover:border-feather hover:text-starlight";
  return (
    <form action={review}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <button className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${cls}`}>{children}</button>
    </form>
  );
}

function Card({ d }: { d: SubmissionDoc }) {
  const id = d._id.toHexString();
  const embed = detectEmbed(d.link);
  return (
    <li className="rounded-2xl border border-line bg-night-raised/40 p-6">
      <div className="grid gap-6 md:grid-cols-[1fr_220px]">
        <div className="min-w-0">
          <p className="text-xs text-dim">
            {d.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC · {d.domain} · {d.tool} · {d.cohort}
          </p>
          <h3 className="mt-1 font-serif text-xl font-semibold tracking-tight" dir="auto">
            {d.title}
          </h3>
          <p className="mt-1 text-sm text-muted" dir="auto">
            for {d.company} · shown as: {creditNames(d).join(", ")}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted" dir="auto">
            {d.summary}
          </p>
          {d.findings.length > 0 && (
            <ul className="mt-3 list-disc pl-5 text-sm leading-relaxed text-muted" dir="auto">
              {d.findings.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          <dl className="mt-4 grid gap-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-dim">Link</dt>
              <dd className="min-w-0 truncate">
                <a href={d.link} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">
                  {d.link}
                </a>{" "}
                <span className="text-dim">{embed ? `(embeds as ${embed.kind})` : "(link only, no embed)"}</span>
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-dim">Team</dt>
              <dd dir="auto">{d.team.join(", ")}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-dim">Email</dt>
              <dd>
                <a href={`mailto:${d.email}`} className="hover:underline">
                  {d.email}
                </a>
              </dd>
            </div>
            {d.slug && (
              <div className="flex gap-2">
                <dt className="text-dim">Page</dt>
                <dd>
                  <a href={`/showcase/${d.slug}`} className="text-feather-soft hover:underline">
                    /showcase/{d.slug}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
        {d.imageId && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/showcase/media/${d.imageId.toHexString()}`}
            alt={`Screenshot of ${d.title}`}
            className="w-full rounded-xl border border-line object-cover"
            loading="lazy"
          />
        )}
      </div>
      <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
        {d.status !== "approved" && (
          <Btn id={id} action="approve" tone="go">
            Approve and publish
          </Btn>
        )}
        {d.status === "approved" && <Btn id={id} action="pending">Unpublish</Btn>}
        {d.status === "pending" && <Btn id={id} action="reject">Reject</Btn>}
        {d.status === "rejected" && (
          <>
            <Btn id={id} action="pending">Back to review</Btn>
            <Btn id={id} action="delete" tone="danger">
              Delete for good
            </Btn>
          </>
        )}
      </div>
    </li>
  );
}
