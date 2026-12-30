"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { Binary, type Db } from "mongodb";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { underLimit } from "@/lib/admin-auth";
import { alertHozaifa } from "@/lib/email";
import { SITE } from "@/lib/site";
import { SHOWCASE_TAG, dataOf, dropUnused, membersOf, sharedCv, type FileDoc, type Member, type ProjectFields, type SubmissionDoc } from "@/lib/showcase-db";
import { DOMAINS, TOOLS, linkProblem, pastedLink } from "@/content/showcase";

export type SubmitState =
  | { status: "idle" }
  /** `token` opens the project again. `live`: it is published, so the changes wait for a review. */
  | { status: "ok"; token?: string; edited?: boolean; live?: boolean }
  | { status: "error"; message: string; fields?: Record<string, string> };

const MAX_IMAGE = 1.5 * 1024 * 1024;
const IMAGE_TYPES = ["image/webp", "image/jpeg", "image/png"];

const lines = (max: number, maxItems: number) =>
  z
    .string()
    .max(max)
    .transform((s) =>
      s
        .split(/\r?\n/)
        .map((l) => l.replace(/^[-•*\d.)\s]+/, "").trim())
        .filter(Boolean)
        .slice(0, maxItems),
    );

const httpsLink = z
  .string()
  .trim()
  .url("Paste a full link starting with https://")
  .refine((u) => u.startsWith("https://"), "The link must start with https://")
  .max(500);

/** "linkedin.com/in/name" and full links both work. */
const linkedin = z
  .string()
  .trim()
  .max(200)
  .transform((s) => (s && !/^https?:/i.test(s) ? `https://${s}` : s).replace(/^http:/i, "https:"))
  .refine((s) => !s || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/?#]+/i.test(s), "Use your LinkedIn profile link, like linkedin.com/in/your-name.")
  .transform((s) => s.split(/[?#]/)[0]);

const member = z.object({
  name: z.string().trim().min(2, "Add every member's name.").max(80),
  role: z.string().trim().max(120).optional(),
  linkedin: linkedin.optional(),
  email: z.union([z.literal(""), z.string().trim().email("Check the member's email.").max(120)]).optional(),
  cv: z.object({ id: z.string().max(64), name: z.string().max(120), shared: z.boolean({ error: "Choose who can open the CV." }) }).optional(),
});

const schema = z
  .object({
    title: z.string().trim().min(3, "Add a title.").max(100, "Keep the title under 100 characters."),
    domain: z.enum(DOMAINS, { error: "Pick a domain." }),
    tool: z.enum(TOOLS, { error: "Pick a tool." }),
    company: z.string().trim().max(80).optional(),
    summary: z.string().trim().min(40, "Write at least two sentences.").max(700, "Keep the summary under 700 characters."),
    findings: lines(900, 4),
    dataKind: z.enum(["public", "own", "course"], { error: "Tell us where the data is from." }),
    dataSource: z.string().trim().max(120, "Keep it under 120 characters.").optional(),
    dataUrl: z.union([z.literal(""), httpsLink]).optional(),
    link: z.union([z.literal(""), httpsLink]),
    members: z.array(member).min(1, "Add at least one name.").max(8, "Eight members at most."),
    credit: z.enum(["full", "first", "team"], { error: "Choose how to credit your team." }),
    teamName: z.string().trim().max(60).optional(),
    cohort: z.string().trim().min(2).max(60),
    email: z.string().trim().email("Enter a valid email.").max(120),
    consentPublish: z.literal("on", { error: "Every team member must agree to publish." }),
    consentData: z.literal("on", { error: "Confirm what the project’s data contains." }),
  })
  .refine((d) => d.credit !== "team" || (d.teamName && d.teamName.length >= 2), {
    message: "Add your team name, or choose another way to be credited.",
    path: ["teamName"],
  })
  .superRefine((d, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (d.dataKind === "course") return; // screenshot only, checked below
    if (!d.link) issue("link", "Paste the link to your project.");
    const problem = linkProblem(d.link);
    if (problem) issue("link", problem);
    if (!d.dataSource || d.dataSource.length < 3) issue("dataSource", "Name the dataset, or say how you made it.");
    if (d.dataKind === "public" && !d.dataUrl) issue("dataUrl", "Add the link to the public dataset.");
  });

function readMembers(raw: unknown): unknown {
  try {
    return JSON.parse(String(raw ?? "[]"));
  } catch {
    return [];
  }
}

/** What the edit page needs to fill the form. Whoever has the team's link gets this, so it holds nothing else. */
export type EditableProject = Omit<ProjectFields, "imageId" | "consent"> & { hasImage: boolean; status: SubmissionDoc["status"]; slug?: string; waiting: boolean };

const findByToken = async (db: Db, token: string) => (/^[\w-]{32}$/.test(token) ? db.collection<SubmissionDoc>("submissions").findOne({ editToken: token }) : null);

export async function openProject(token: string): Promise<EditableProject | null> {
  const db = await getDb().catch(() => null);
  const doc = db && (await findByToken(db, String(token)));
  if (!doc) return null;
  const d = doc.draft ?? doc;
  return {
    title: d.title, domain: d.domain, tool: d.tool, company: d.company, data: dataOf(d), summary: d.summary, findings: d.findings, link: d.link,
    team: d.team, members: membersOf(d), credit: d.credit, teamName: d.teamName, cohort: d.cohort, email: d.email,
    hasImage: !!d.imageId, status: doc.status, slug: doc.status === "approved" ? doc.slug : undefined, waiting: !!doc.draft,
  };
}

/** Sends a new project, or, with the token from a team's edit link, changes one. */
export async function submitProject(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  // Bots fill every field (honeypot) or submit instantly.
  if (String(form.get("website") ?? "") !== "") return { status: "ok" };
  const started = Number(form.get("started") ?? 0);
  if (!started || Date.now() - started < 4000) {
    return { status: "error", message: "That was quick. Please check the form and send it again." };
  }

  const db = await getDb().catch(() => null);
  if (!db) return { status: "error", message: "Submissions are closed right now. Please use the email link instead." };

  const token = String(form.get("token") ?? "");
  const old = token ? await findByToken(db, token) : null;
  if (token && !old) return { status: "error", message: "This edit link no longer works. Ask Hozaifa for a new one." };
  const before = old?.draft ?? old;

  const cohortChoice = String(form.get("cohort") ?? "");
  const raw = {
    title: form.get("title"),
    domain: form.get("domain"),
    tool: form.get("tool"),
    company: form.get("company") || undefined,
    dataKind: form.get("dataKind"),
    dataSource: form.get("dataSource") || undefined,
    dataUrl: form.get("dataUrl") ?? "",
    summary: form.get("summary"),
    findings: form.get("findings") ?? "",
    link: pastedLink(String(form.get("link") ?? "")),
    members: readMembers(form.get("members")),
    credit: form.get("credit"),
    teamName: form.get("teamName") || undefined,
    cohort: cohortChoice === "other" ? form.get("cohortOther") : cohortChoice,
    email: form.get("email"),
    consentPublish: form.get("consentPublish"),
    consentData: form.get("consentData"),
  };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      const who = k === "members" && typeof issue.path[1] === "number" ? `Member ${issue.path[1] + 1}: ` : "";
      fields[k] ??= who + issue.message;
    }
    return { status: "error", message: "Some answers need a fix.", fields };
  }

  const file = form.get("screenshot");
  let image: { data: Buffer; type: string } | undefined;
  if (file instanceof File && file.size > 0) {
    if (!IMAGE_TYPES.includes(file.type)) {
      return { status: "error", message: "Some answers need a fix.", fields: { screenshot: "Use a PNG, JPG or WebP image." } };
    }
    if (file.size > MAX_IMAGE) {
      return { status: "error", message: "Some answers need a fix.", fields: { screenshot: "The screenshot is too large (max 1.5 MB)." } };
    }
    image = { data: Buffer.from(await file.arrayBuffer()), type: file.type };
  }

  if (parsed.data.dataKind === "course" && !image && !before?.imageId) {
    return { status: "error", message: "Some answers need a fix.", fields: { screenshot: "Add a screenshot: it's what the site shows for a project on the course files." } };
  }

  // A whole class shares one connection, so the limit is for a room, not for a person.
  if (!(await underLimit(old ? "edit" : "submit", old ? 120 : 60))) {
    return { status: "error", message: "Too many submissions from this connection. Please try again in an hour." };
  }

  const d = parsed.data;
  // A CV must be a fresh upload nobody has claimed, or one this project already has.
  const mine = new Set([old, old?.draft].flatMap((x) => x?.members?.map((m) => m.cv?.id) ?? []));
  const fresh = d.members.flatMap((m) => (m.cv && !mine.has(m.cv.id) ? [m.cv.id] : []));
  const files = db.collection<FileDoc>("files");
  if (fresh.length) {
    const claimed = await files.updateMany({ _id: { $in: fresh }, expiresAt: { $exists: true } }, { $unset: { expiresAt: "" } });
    if (claimed.matchedCount !== new Set(fresh).size) {
      return { status: "error", message: "Some answers need a fix.", fields: { members: "A CV was uploaded too long ago. Please choose the file again." } };
    }
  }
  const members: Member[] = d.members.map((m) => ({
    name: m.name,
    role: m.role || undefined,
    linkedin: m.linkedin || undefined,
    email: m.email?.toLowerCase() || undefined,
    cv: m.cv,
  }));

  let imageId = before?.imageId;
  if (image) {
    const res = await db.collection("images").insertOne({
      data: new Binary(image.data),
      type: image.type,
      size: image.data.length,
      createdAt: new Date(),
    });
    imageId = res.insertedId;
  }

  const fields: ProjectFields = {
    title: d.title,
    domain: d.domain,
    tool: d.tool,
    company: d.company,
    data: { kind: d.dataKind, source: d.dataSource, url: d.dataKind === "public" ? d.dataUrl || undefined : undefined },
    summary: d.summary,
    findings: d.findings,
    link: d.dataKind === "course" ? "" : d.link,
    team: members.map((m) => m.name),
    members,
    credit: d.credit,
    teamName: d.teamName,
    cohort: d.cohort,
    email: d.email.toLowerCase(),
    imageId,
    consent: { publish: true, dataOk: true, at: new Date() },
  };
  const col = db.collection<SubmissionDoc>("submissions");

  if (old) {
    const live = old.status === "approved";
    if (live) {
      await col.updateOne({ _id: old._id }, { $set: { draft: { ...fields, at: new Date() } } }, { ignoreUndefined: true });
      await dropUnused(db, [old.draft], [old, fields]);
      // Taking a CV down never waits for a review.
      const still = new Set(members.filter((m) => sharedCv(fields, m)).map((m) => m.name));
      const kept = old.members?.map((m) => (m.cv?.shared && !still.has(m.name) ? { ...m, cv: { ...m.cv, shared: false } } : m));
      if (kept?.some((m, i) => m !== old.members![i])) {
        await col.updateOne({ _id: old._id }, { $set: { members: kept } }, { ignoreUndefined: true });
        updateTag(SHOWCASE_TAG);
      }
    } else {
      // Every field is replaced, so one the team emptied has to go too.
      const gone = (["company", "teamName", "imageId"] as const).filter((k) => fields[k] === undefined);
      await col.updateOne(
        { _id: old._id },
        { $set: { ...fields, status: "pending" }, $unset: { draft: "", ...Object.fromEntries(gone.map((k) => [k, ""])) } },
        { ignoreUndefined: true },
      );
      await dropUnused(db, [old, old.draft], [fields]);
    }
    await alertHozaifa(`Showcase project changed: ${d.title}`, `The team changed ${d.title}.${live ? " The page keeps the old version until you accept." : ""}\n\nReview it: ${SITE.url}/admin`);
    return { status: "ok", token, edited: true, live };
  }

  const editToken = randomBytes(24).toString("base64url");
  await col.insertOne({ ...fields, status: "pending", createdAt: new Date(), editToken } as SubmissionDoc, { ignoreUndefined: true });
  await alertHozaifa(
    `New showcase submission: ${d.title}`,
    `${d.title} (${d.domain}, ${d.tool}, ${d.cohort})\n\n${d.summary}\n\nReview it: ${SITE.url}/admin`,
  );
  return { status: "ok", token: editToken };
}
