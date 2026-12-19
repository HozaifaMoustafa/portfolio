import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import NowEditor from "@/components/admin/NowEditor";
import { getDb } from "@/lib/db";
import type { NowDoc } from "@/lib/now-db";
import { NOW_DRAFT } from "@/content/now";

export const metadata: Metadata = { title: "Now · Admin", robots: { index: false, follow: false } };

export default function AdminNowPage() {
  return (
    <AdminShell tab="now" title="Now page">
      <Editor />
    </AdminShell>
  );
}

async function Editor() {
  const db = await getDb();
  const doc = db ? await db.collection<NowDoc>("pages").findOne({ _id: "now" }) : null;
  return (
    <NowEditor
      body={doc?.draft ?? NOW_DRAFT.body}
      live={Boolean(doc?.live)}
      liveAt={doc?.liveAt?.toISOString()}
      fromDraft={!doc}
    />
  );
}
