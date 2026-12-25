"use client";

import { useActionState } from "react";
import { confirmEnrollment, startEnrollment } from "./actions";
import {
  initialConfirmState,
  initialEnrollState,
} from "./state";

export function EnrollmentFlow() {
  const [enroll, startAction, starting] = useActionState(
    startEnrollment,
    initialEnrollState,
  );
  const [confirm, confirmAction, confirming] = useActionState(
    confirmEnrollment,
    initialConfirmState,
  );

  return (
    <div className="admin-mfa-setup">
      {enroll.factorId ? (
        <>
          <div className="admin-mfa-qr">
            {enroll.qrCode ? (
              // Supabase returns a data-URI SVG for the TOTP QR code.
              <img src={enroll.qrCode} alt="Scan this QR code with your authenticator app" width={180} height={180} />
            ) : null}
            <div>
              <p className="admin-field-hint">Can&apos;t scan? Enter this secret manually:</p>
              <code className="admin-mfa-secret">{enroll.secret}</code>
            </div>
          </div>

          <form className="admin-form" action={confirmAction}>
            <input type="hidden" name="factorId" value={enroll.factorId} />
            <div className="admin-field">
              <label htmlFor="enroll-code">6-digit code</label>
              <input
                id="enroll-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9 ]{6,7}"
                maxLength={7}
                required
                placeholder="123 456"
              />
            </div>
            <button
              className="admin-btn admin-btn--primary"
              type="submit"
              disabled={confirming}
            >
              {confirming ? "Verifying…" : "Enable two-factor"}
            </button>
          </form>

          {confirm.message ? (
            <p
              className={`admin-alert ${confirm.ok ? "admin-alert--ok" : "admin-alert--error"}`}
              role="status"
            >
              {confirm.message}
            </p>
          ) : null}
        </>
      ) : (
        <form action={startAction}>
          <button className="admin-btn admin-btn--primary" type="submit" disabled={starting}>
            {starting ? "Preparing…" : "Set up authenticator app"}
          </button>
          {enroll.message ? (
            <p className="admin-alert admin-alert--error" role="alert">
              {enroll.message}
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
