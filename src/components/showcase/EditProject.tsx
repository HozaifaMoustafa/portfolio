"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { openProject, type EditableProject } from "@/app/showcase/submit/actions";
import { useT } from "@/components/lang";
import SubmitForm from "@/components/showcase/SubmitForm";

/** Opens a project from the secret after the # in the team's link. */
export default function EditProject({ formUrl }: { formUrl: string }) {
  const t = useT();
  const [state, setState] = useState<{ token: string; project: EditableProject } | "loading" | "missing">("loading");
  useEffect(() => {
    let live = true;
    const load = async () => {
      const token = window.location.hash.slice(1);
      const project = token ? await openProject(token).catch(() => null) : null;
      if (live) setState(project ? { token, project } : "missing");
    };
    void load();
    addEventListener("hashchange", load);
    return () => {
      live = false;
      removeEventListener("hashchange", load);
    };
  }, []);

  if (state === "loading") return <p className="mt-10 text-base text-muted" role="status">{t("Opening your project…")}</p>;
  if (state === "missing")
    return (
      <div className="mt-10 rounded-3xl border border-line bg-night-raised/40 p-8" role="status">
        <h2 className="font-serif text-2xl font-semibold tracking-tight">{t("This link doesn't open a project")}</h2>
        <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-muted">
          {t("Check that you copied all of it. If it is lost, ask Hozaifa for a new one:")} <Link href="/#contact" className="text-feather-soft underline underline-offset-[3px]">{t("send a message")}</Link>
        </p>
      </div>
    );
  const { project, token } = state;
  return (
    <>
      <p className="mt-6 rounded-2xl border border-line p-5 text-base leading-relaxed text-muted">
        {project.slug ? (
          <>
            {t("Your project is live.")}{" "}
            <Link href={`/showcase/${project.slug}`} className="text-feather-soft underline underline-offset-[3px]">
              {t("Open its page")}
            </Link>{" "}
            {t("Changes appear there after Hozaifa accepts them. Hiding a CV works right away.")}
          </>
        ) : (
          t("Your project is waiting for a review. Changes here replace what you sent.")
        )}
        {project.waiting && <> {t("You already sent a change that is waiting. This is that version.")}</>}
      </p>
      <SubmitForm key={token} formUrl={formUrl} edit={{ token, project }} />
    </>
  );
}
