import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";

export type AssuranceStatus = {
  currentLevel: string | null;
  nextLevel: string | null;
  /** True when the account has a verified factor but this session is still AAL1. */
  needsChallenge: boolean;
};

export type StaffRole = "admin" | "staff";

export type StaffProfile = {
  full_name: string | null;
  role: "admin" | "staff" | "customer";
  is_active: boolean;
};

export type AdminContext =
  | { configured: false }
  | { configured: true; supabase: SupabaseClient; user: User; profile: StaffProfile; staff: true }
  | { configured: true; supabase: SupabaseClient; user: User; profile: StaffProfile | null; staff: false }
  | { configured: true; supabase: SupabaseClient; user: null; profile: null; staff: false };

export async function getAdminContext(): Promise<AdminContext> {
  const supabase = await createServerSupabase();
  if (!supabase) return { configured: false };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, supabase, user: null, profile: null, staff: false };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle<StaffProfile>();

  const staff = Boolean(
    profile &&
      profile.is_active &&
      (profile.role === "admin" || profile.role === "staff"),
  );

  return {
    configured: true,
    supabase,
    user,
    profile: profile ?? null,
    staff,
  } as AdminContext;
}

/** Current AAL level of the session. Missing factors mean no challenge. */
export async function getAssuranceStatus(
  supabase: SupabaseClient,
): Promise<AssuranceStatus> {
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!data) return { currentLevel: null, nextLevel: null, needsChallenge: false };

  return {
    currentLevel: data.currentLevel,
    nextLevel: data.nextLevel,
    needsChallenge: data.nextLevel === "aal2" && data.currentLevel !== "aal2",
  };
}

/**
 * For Server Actions: returns the staff context or null after verifying.
 * Requires both an active staff role and a completed two-factor challenge
 * (AAL2) whenever the account has a verified factor, so a stolen AAL1 cookie
 * cannot be replayed against mutations.
 */
export async function requireStaff(): Promise<
  Extract<AdminContext, { staff: true }> | null
> {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const assurance = await getAssuranceStatus(ctx.supabase);
  if (assurance.needsChallenge) return null;

  return ctx;
}
