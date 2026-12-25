"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { initialEnrollState, type ConfirmState, type EnrollState } from "./state";

export async function startEnrollment(
  _prev: EnrollState,
  _formData: FormData,
): Promise<EnrollState> {
  const staff = await requireStaff();
  if (!staff) return { ...initialEnrollState, message: "Your session needs re-verification. Sign in again." };

  // Clear abandoned enrollments so retries do not pile up unverified factors.
  // `all` includes unverified factors; the `totp` bucket only holds verified ones.
  const { data: existing } = await staff.supabase.auth.mfa.listFactors();
  for (const factor of existing?.all ?? []) {
    if (factor.factor_type === "totp" && factor.status === "unverified") {
      await staff.supabase.auth.mfa.unenroll({ factorId: factor.id });
    }
  }

  const { data, error } = await staff.supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "TBG admin",
  });

  if (error || !data) {
    return {
      ...initialEnrollState,
      message: "Could not start enrollment. Check that TOTP is enabled in Supabase Auth.",
    };
  }

  return {
    ok: true,
    message: null,
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
  };
}

export async function confirmEnrollment(
  _prev: ConfirmState,
  formData: FormData,
): Promise<ConfirmState> {
  const staff = await requireStaff();
  if (!staff) return { ok: false, message: "Your session needs re-verification. Sign in again." };

  const factorId = String(formData.get("factorId") ?? "").trim();
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");

  if (!factorId) return { ok: false, message: "Start enrollment again." };
  if (!/^\d{6}$/.test(code)) {
    return { ok: false, message: "Enter the 6-digit code from your authenticator app." };
  }

  const { error } = await staff.supabase.auth.mfa.challengeAndVerify({
    factorId,
    code,
  });

  if (error) {
    return { ok: false, message: "That code did not work. Try the current code." };
  }

  revalidatePath("/admin/security");
  revalidatePath("/admin");

  return { ok: true, message: "Two-factor authentication is now enabled." };
}

export async function removeFactor(formData: FormData) {
  const staff = await requireStaff();
  if (!staff) redirect("/admin/login");

  const factorId = String(formData.get("factorId") ?? "").trim();
  if (factorId) {
    await staff.supabase.auth.mfa.unenroll({ factorId });
  }

  revalidatePath("/admin/security");
  redirect("/admin/security");
}
