"use server";

import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

export type MfaState = { error: string | null };

export async function verifyTotp(
  _prev: MfaState,
  formData: FormData,
): Promise<MfaState> {
  const supabase = await createServerSupabase();
  if (!supabase) return { error: "Supabase is not configured." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const factorId = String(formData.get("factorId") ?? "").trim();
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  const nextRaw = String(formData.get("next") ?? "");
  const next = nextRaw.startsWith("/admin") ? nextRaw : "/admin";

  if (!factorId) return { error: "No authenticator factor selected." };
  if (!/^\d{6}$/.test(code)) {
    return { error: "Enter the 6-digit code from your authenticator app." };
  }

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) {
    return { error: "That code did not work. Wait for a new code and try again." };
  }

  redirect(next);
}
