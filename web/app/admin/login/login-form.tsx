"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/actions";

const initialState: LoginState = { error: null };

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, initialState);

  return (
    <form className="admin-form" action={action}>
      <input type="hidden" name="next" value={next} />

      <div className="admin-field">
        <label htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@thebillionairegroup.com"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Your password"
        />
      </div>

      {state.error ? (
        <p className="admin-alert admin-alert--error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="admin-btn admin-btn--primary" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
        <span aria-hidden="true">{pending ? "" : "→"}</span>
      </button>

      <p className="admin-form-note">
        Staff accounts only. Access is granted by a TBG administrator and should be
        protected with two-factor authentication.
      </p>
    </form>
  );
}
