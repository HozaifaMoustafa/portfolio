"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 grid max-w-sm gap-4">
      <label htmlFor="password" className="text-sm font-medium">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="rounded-xl border border-line bg-night-deep/70 px-4 py-3 text-base focus:border-feather focus:outline-none"
      />
      {state.error && (
        <p className="text-sm text-[#f3a8a8]" role="alert">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="justify-self-start rounded-full bg-feather-deep px-6 py-3 text-sm font-semibold text-starlight hover:bg-feather disabled:opacity-60"
      >
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
