import type { SupabaseClient } from "@supabase/supabase-js";
import { generateInviteCode } from "@/lib/utils";
import type { Household, HouseholdMember, Profile } from "@/types/database";

export async function getUserHousehold(
  supabase: SupabaseClient
): Promise<{
  household: Household | null;
  members: (HouseholdMember & { profile: Profile })[];
}> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { household: null, members: [] };

  const { data: membership } = await supabase
    .from("household_members")
    .select("household_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership) return { household: null, members: [] };

  const { data: household } = await supabase
    .from("households")
    .select("*")
    .eq("id", membership.household_id)
    .single();

  const { data: members } = await supabase
    .from("household_members")
    .select("*, profile:profiles(*)")
    .eq("household_id", membership.household_id);

  return {
    household: household as Household | null,
    members: (members ?? []).map((m) => ({
      ...m,
      profile: m.profile as Profile,
    })),
  };
}

export async function createHousehold(
  supabase: SupabaseClient,
  name: string
): Promise<Household | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const inviteCode = generateInviteCode();

  const { data: household, error } = await supabase
    .from("households")
    .insert({ name, invite_code: inviteCode, created_by: user.id })
    .select()
    .single();

  if (error || !household) return null;

  await supabase.from("household_members").insert({
    household_id: household.id,
    user_id: user.id,
    role: "owner",
  });

  return household as Household;
}

export async function joinHousehold(
  supabase: SupabaseClient,
  inviteCode: string
): Promise<{ success: boolean; error?: string }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { data: existing } = await supabase
    .from("household_members")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return { success: false, error: "You already belong to a household" };
  }

  const { data: household } = await supabase
    .from("households")
    .select("id")
    .eq("invite_code", inviteCode.toUpperCase())
    .maybeSingle();

  if (!household) {
    return { success: false, error: "Invalid invite code" };
  }

  const { error } = await supabase.from("household_members").insert({
    household_id: household.id,
    user_id: user.id,
    role: "member",
  });

  if (error) {
    if (error.message.includes("at most 2 members")) {
      return { success: false, error: "This household already has 2 members" };
    }
    return { success: false, error: error.message };
  }

  return { success: true };
}
