import { getDb } from "@/lib/db";
import Embed from "@/components/showcase/Embed";
import { DATA_KINDS } from "@/content/showcase";
import { detectEmbed } from "@/lib/showcase-link";
import { creditNames, dataOf, membersOf, sharedCv, type ProjectFields, type Status, type SubmissionDoc } from "@/lib/showcase-db";
import { review } from "@/app/admin/actions";

/* The showcase review queue on /admin: pending, live and rejected submissions. */

const SECTIONS: { status: Status; title: string }[] = [
  { status: "pending", title: "Waiting for review" },
  { status: "approved", title: "Live on the showcase" },
  { status: "rejected", title: "Rejected" },
];

export default async function SubmissionsQueue() {
  const db = await getDb();
  const docs = db
    ? await db.collection<SubmissionDoc>("submissions").find({}).sort({ createdAt: -1 }).limit(300).toArray()
    : [];
  return (
    <>
      {SECTIONS.map((s) => {
        const list = docs.filter((d) => d.status === s.status).sort((a, b) => Number(!!b.draft) - Number(!!a.draft)); // changes to accept come first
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
      ? "bg-feather-deep text-on-accent hover:bg-feather"
      : tone === "danger"
        ? "border border-alert/50 text-alert hover:bg-alert/10"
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
  const data: NonNullable<SubmissionDoc["data"]> = dataOf(d);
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
            {d.company && `for ${d.company} · `}shown as: {creditNames(d).join(", ")}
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
              <dt className="text-dim">Data</dt>
              <dd className="min-w-0 truncate" dir="auto">
                {DATA_KINDS.find((k) => k.value === data.kind)?.label}
                {data.source && `: ${data.source}`}{" "}
                {data.url && (
                  <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">
                    {data.url}
                  </a>
                )}
              </dd>
            </div>
            {d.link && <div className="flex gap-2">
              <dt className="text-dim">Link</dt>
              <dd className="min-w-0 truncate">
                <a href={d.link} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">
                  {d.link}
                </a>{" "}
                <span className="text-dim">{embed ? `(embeds as ${embed.kind})` : "(link only, no embed)"}</span>
              </dd>
            </div>}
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
            src={`/media/${d.imageId.toHexString()}`}
            alt={`Screenshot of ${d.title}`}
            className="w-full rounded-xl border border-line object-cover"
            loading="lazy"
          />
        )}
      </div>
      <Members d={d} />
      {d.draft && <Changes d={d} draft={d.draft} />}
      {d.editToken && (
        <p className="mt-5 break-all text-sm text-dim">
          The team&apos;s private link:{" "}
          <a href={`/showcase/edit#${d.editToken}`} className="font-mono text-feather-soft hover:underline">
            /showcase/edit#{d.editToken}
          </a>
        </p>
      )}
      {embed && d.status !== "rejected" && (
        <details className="mt-6 border-t border-line pt-5">
          <summary className="cursor-pointer text-sm font-medium text-feather-soft">Check the live dashboard here</summary>
          <div className="mt-4">
            <Embed kind={embed.kind} src={embed.src} title={d.title} />
          </div>
        </details>
      )}
      <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
        {d.status !== "approved" && (
          <Btn id={id} action="approve" tone="go">
            Approve and publish
          </Btn>
        )}
        {d.draft && d.status === "approved" && (
          <>
            <Btn id={id} action="apply" tone="go">
              Accept the changes
            </Btn>
            <Btn id={id} action="discard">Discard them</Btn>
          </>
        )}
        {d.status === "approved" && <Btn id={id} action="pending">Unpublish</Btn>}
        <Btn id={id} action="newlink">{d.editToken ? "Replace the team's link" : "Make a link for the team"}</Btn>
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

/** Everyone in the team, with what a recommendation needs. */
function Members({ d }: { d: ProjectFields }) {
  return (
    <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
      {membersOf(d).map((m, i) => (
        <li key={i} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-3">
          <span className="font-medium text-starlight" dir="auto">
            {m.name}
          </span>
          {m.role && <span className="text-muted" dir="auto">{m.role}</span>}
          {m.email && <a href={`mailto:${m.email}`} className="text-muted hover:underline">{m.email}</a>}
          {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="text-feather-soft hover:underline">LinkedIn</a>}
          {m.cv && (
            <a href={`/showcase/cv/${m.cv.id}`} target="_blank" rel="noopener" className="text-feather-soft hover:underline">
              CV {sharedCv(d, m) ? "(public)" : "(only you)"}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/** What a published team wants to change, next to what is live. */
function Changes({ d, draft }: { d: SubmissionDoc; draft: NonNullable<SubmissionDoc["draft"]> }) {
  const text = (x: ProjectFields): [string, string][] => [
    ["Title", x.title],
    ["Domain", x.domain],
    ["Tool", x.tool],
    ["For", x.company ?? ""],
    ["Summary", x.summary],
    ["Findings", x.findings.join("\n")],
    ["Link", x.link],
    ["Data", [dataOf(x).kind, dataOf(x).source, dataOf(x).url].filter(Boolean).join(" · ")],
    ["Shown as", creditNames(x).join(", ")],
    ["Course", x.cohort],
    ["Email", x.email],
  ];
  const now = text(d);
  const changed = text(draft).flatMap(([k, v], i) => (v === now[i][1] ? [] : [{ k, v, old: now[i][1] }]));
  const team = JSON.stringify(membersOf(d)) !== JSON.stringify(membersOf(draft));
  const image = draft.imageId && !d.imageId?.equals(draft.imageId);
  const embed = detectEmbed(draft.link);
  return (
    <section aria-label="Changes to accept" className="mt-5 rounded-2xl border border-feather p-5">
      <h4 className="font-medium text-starlight">The team sent changes. The page still shows the old version.</h4>
      <dl className="mt-3 grid gap-3 text-sm leading-relaxed">
        {changed.map((c) => (
          <div key={c.k}>
            <dt className="text-dim">{c.k}</dt>
            {c.old && <dd className="whitespace-pre-line break-words text-dim line-through" dir="auto">{c.old}</dd>}
            <dd className="whitespace-pre-line break-words text-starlight" dir="auto">{c.v || "(removed)"}</dd>
          </div>
        ))}
        {!changed.length && !team && !image && <p className="text-muted">Nothing looks different.</p>}
      </dl>
      {team && <Members d={draft} />}
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/media/${draft.imageId!.toHexString()}`} alt="The new screenshot" className="mt-4 max-h-56 rounded-xl border border-line" loading="lazy" />
      )}
      {embed && draft.link !== d.link && (
        <div className="mt-4">
          <Embed kind={embed.kind} src={embed.src} title={draft.title} />
        </div>
      )}
    </section>
  );
}
