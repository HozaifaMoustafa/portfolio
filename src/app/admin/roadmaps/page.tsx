import type { Metadata } from "next";
import type { ObjectId } from "mongodb";
import AdminShell from "@/components/admin/AdminShell";
import { getDb } from "@/lib/db";
import type { Answers } from "@/lib/roadmap/engine";

export const metadata: Metadata = { title: "Roadmaps · Admin", robots: { index: false, follow: false } };

type RoadmapDoc = {
  _id: ObjectId;
  answers: Answers;
  code: string;
  note?: string;
  tailored: string;
  createdAt: Date;
};

const WHO = { student: "Student", switcher: "Career switcher", professional: "Works with data", manager: "Manager" } as const;
const GOAL = { job: "First job", faster: "Faster reports", decide: "Decide with data", next: "Go further" } as const;
const LV = ["new", "some", "confident"];

export default function RoadmapsAdminPage() {
  return (
    <AdminShell tab="roadmaps" title="Roadmaps">
      <List />
    </AdminShell>
  );
}

function tally<T extends string>(docs: RoadmapDoc[], pick: (d: RoadmapDoc) => T) {
  const m = new Map<T, number>();
  for (const d of docs) m.set(pick(d), (m.get(pick(d)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

async function List() {
  const db = await getDb();
  const docs = db ? await db.collection<RoadmapDoc>("roadmaps").find({}).sort({ createdAt: -1 }).limit(300).toArray() : [];
  const who = tally(docs, (d) => WHO[d.answers.who]);
  const goal = tally(docs, (d) => GOAL[d.answers.goal]);
  return (
    <>
      <p className="mt-6 max-w-[65ch] text-sm leading-relaxed text-muted">
        Who builds a roadmap at <a href="/roadmaps/data-analysis" className="text-feather-soft hover:underline">/roadmaps/data-analysis</a>, and
        what they answered. No names, emails or IP addresses. Notes are what visitors typed in the optional last question.
      </p>
      {docs.length === 0 ? (
        <p className="mt-10 text-muted">No roadmaps yet.</p>
      ) : (
        <>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            {[
              ["Who", who],
              ["Goal", goal],
            ].map(([label, rows]) => (
              <div key={label as string} className="rounded-2xl border border-line p-5">
                <dt className="text-sm text-dim">{label as string} (last {docs.length})</dt>
                <dd className="mt-2 space-y-1 text-sm">
                  {(rows as [string, number][]).map(([k, n]) => (
                    <p key={k} className="flex justify-between gap-4">
                      <span className="text-starlight">{k}</span>
                      <span className="font-mono text-muted">{n}</span>
                    </p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <ul className="mt-8 space-y-3">
            {docs.map((d) => {
              const a = d.answers;
              return (
                <li key={d._id.toHexString()} className="rounded-2xl border border-line p-5">
                  <p className="text-xs text-dim">
                    {d.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC · AI: {d.tailored}
                  </p>
                  <p className="mt-2 text-sm text-starlight">
                    {WHO[a.who]} · {GOAL[a.goal]} · {a.hours} h/week · {a.deadline ? `${a.deadline} weeks` : "no deadline"} · {a.computer}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Excel {LV[a.levels.excel]}, Power BI {LV[a.levels.powerbi]}, SQL {LV[a.levels.sql]}, Python {LV[a.levels.python]}
                    {a.data.length ? ` · data: ${a.data.join(", ")} · for ${a.audience}` : ""}
                  </p>
                  {d.note ? (
                    <p className="mt-2 text-sm text-dune" dir="auto">
                      “{d.note}”
                    </p>
                  ) : null}
                  <a href={`/roadmaps/data-analysis?r=${d.code}`} className="mt-2 inline-block text-sm text-feather-soft hover:underline">
                    See their roadmap
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
