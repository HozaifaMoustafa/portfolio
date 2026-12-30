import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { connection } from "next/server";
import LoginForm from "@/components/admin/LoginForm";
import { hasDb } from "@/lib/db";
import { adminEnabled, isAdmin } from "@/lib/admin-auth";
import { logout } from "@/app/admin/actions";

/*
 * Frame for every /admin page: title, tabs, and the login gate. The page's content (children) is only
 * rendered once the visitor is logged in, so nothing private runs or leaks before that.
 */

const TABS = [
  { key: "submissions", label: "Submissions", href: "/admin" },
  { key: "notes", label: "Notes", href: "/admin/notes" },
  { key: "novel", label: "Novel", href: "/admin/novel" },
  { key: "now", label: "Now", href: "/admin/now" },
  { key: "messages", label: "Messages", href: "/admin/messages" },
  { key: "reviews", label: "Reviews", href: "/admin/reviews" },
  { key: "subscribers", label: "Subscribers", href: "/admin/subscribers" },
  { key: "questions", label: "Questions", href: "/admin/questions" },
  { key: "roadmaps", label: "Roadmaps", href: "/admin/roadmaps" },
] as const;

export type AdminTab = (typeof TABS)[number]["key"];

export default function AdminShell({ tab, title, children }: { tab: AdminTab; title: string; children: ReactNode }) {
  return (
    <main id="main" className="min-h-screen bg-night px-[max(5vw,16px)] py-14">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Admin" className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              aria-current={t.key === tab ? "page" : undefined}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                t.key === tab ? "bg-night-raised text-starlight" : "text-muted hover:text-starlight"
              }`}
            >
              {t.label}
            </Link>
          ))}
          <Link href="/" className="ml-auto text-sm text-dim hover:text-starlight">
            Site <span aria-hidden>↗</span>
          </Link>
        </nav>
        <h1 className="mt-10 font-serif text-4xl font-semibold tracking-tight">{title}</h1>
        <Suspense fallback={<p className="mt-8 text-muted">Loading…</p>}>
          <Gate>{children}</Gate>
        </Suspense>
      </div>
    </main>
  );
}

async function Gate({ children }: { children: ReactNode }) {
  await connection(); // admin pages are always per request, never prerendered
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
  return (
    <>
      <form action={logout} className="mt-2">
        <button className="text-sm text-dim underline-offset-4 hover:text-starlight hover:underline">Log out</button>
      </form>
      {children}
    </>
  );
}
