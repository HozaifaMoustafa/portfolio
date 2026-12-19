import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import SubmissionsQueue from "@/components/admin/SubmissionsQueue";

/* Hozaifa's private admin. Not linked anywhere, never indexed (robots.ts disallows /admin too). */

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <AdminShell tab="submissions" title="Showcase review">
      <SubmissionsQueue />
    </AdminShell>
  );
}
