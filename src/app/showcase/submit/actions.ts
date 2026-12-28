"use server";

import { Binary } from "mongodb";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { underLimit } from "@/lib/admin-auth";
import { alertHozaifa } from "@/lib/email";
import { SITE } from "@/lib/site";
import type { SubmissionDoc } from "@/lib/showcase-db";
import { DOMAINS, TOOLS, linkProblem, pastedLink } from "@/content/showcase";

export type SubmitState =
  | { status: "idle" }
  | { status: "ok" }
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
    team: lines(600, 8).refine((t) => t.length >= 1, "Add at least one name."),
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

export async function submitProject(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  // Bots fill every field (honeypot) or submit instantly.
  if (String(form.get("website") ?? "") !== "") return { status: "ok" };
  const started = Number(form.get("started") ?? 0);
  if (!started || Date.now() - started < 4000) {
    return { status: "error", message: "That was quick. Please check the form and send it again." };
  }

  const db = await getDb().catch(() => null);
  if (!db) return { status: "error", message: "Submissions are closed right now. Please use the email link instead." };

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
    team: form.get("team"),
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
      fields[k] ??= issue.message;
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

  if (parsed.data.dataKind === "course" && !image) {
    return { status: "error", message: "Some answers need a fix.", fields: { screenshot: "Add a screenshot: it's what the site shows for a project on the course files." } };
  }

  if (!(await underLimit("submit", 5))) {
    return { status: "error", message: "Too many submissions from this connection. Please try again in an hour." };
  }

  const d = parsed.data;
  let imageId;
  if (image) {
    const res = await db.collection("images").insertOne({
      data: new Binary(image.data),
      type: image.type,
      size: image.data.length,
      createdAt: new Date(),
    });
    imageId = res.insertedId;
  }

  const doc: Omit<SubmissionDoc, "_id"> = {
    status: "pending",
    createdAt: new Date(),
    title: d.title,
    domain: d.domain,
    tool: d.tool,
    company: d.company,
    data: { kind: d.dataKind, source: d.dataSource, url: d.dataKind === "public" ? d.dataUrl || undefined : undefined },
    summary: d.summary,
    findings: d.findings,
    link: d.dataKind === "course" ? "" : d.link,
    team: d.team,
    credit: d.credit,
    teamName: d.teamName,
    cohort: d.cohort,
    email: d.email.toLowerCase(),
    imageId,
    consent: { publish: true, dataOk: true, at: new Date() },
  };
  await db.collection("submissions").insertOne(doc);
  await alertHozaifa(
    `New showcase submission: ${d.title}`,
    `${d.title} (${d.domain}, ${d.tool}, ${d.cohort})\n\n${d.summary}\n\nReview it: ${SITE.url}/admin`,
  );
  return { status: "ok" };
}
