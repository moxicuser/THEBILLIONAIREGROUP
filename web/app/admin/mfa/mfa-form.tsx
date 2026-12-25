"use client";

import { useActionState } from "react";
import { verifyTotp, type MfaState } from "./actions";

const initialState: MfaState = { error: null };

type Factor = { id: string; friendly_name?: string };

type Props = {
  factors: Factor[];
  next: string;
};

export function MfaForm({ factors, next }: Props) {
  const [state, action, pending] = useActionState(verifyTotp, initialState);

  return (
    <form className="admin-form" action={action}>
      <input type="hidden" name="next" value={next} />

      {factors.length > 1 ? (
        <div className="admin-field">
          <label htmlFor="mfa-factor">Authenticator</label>
          <select id="mfa-factor" name="factorId" defaultValue={factors[0]?.id}>
            {factors.map((factor) => (
              <option key={factor.id} value={factor.id}>
                {factor.friendly_name ?? "Authenticator app"}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <input type="hidden" name="factorId" value={factors[0]?.id ?? ""} />
      )}

      <div className="admin-field">
        <label htmlFor="mfa-code">6-digit code</label>
        <input
          id="mfa-code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          required
          autoFocus
          placeholder="123 456"
        />
      </div>

      {state.error ? (
        <p className="admin-alert admin-alert--error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="admin-btn admin-btn--primary" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Verify and continue"}
      </button>

      <p className="admin-form-note">
        Open your authenticator app and enter the current code for The Billionaire Group.
      </p>
    </form>
  );
}
