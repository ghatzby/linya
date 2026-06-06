import { redirect } from "next/navigation";
import { Copy, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { InviteCodeCopy } from "@/components/settings/invite-code-copy";
import type { Profile } from "@/types/database";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { household, members } = await getUserHousehold(supabase);
  if (!household) redirect("/onboarding");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Settings
        </h1>
        <p className="text-stone-500 mt-1">
          Manage your household and account.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-stone-500">Name</p>
          <p className="font-medium text-stone-900">
            {(profile as Profile)?.full_name || "—"}
          </p>
          <p className="text-sm text-stone-500 mt-3">Email</p>
          <p className="font-medium text-stone-900">{user.email}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-violet-500" />
            Household
          </CardTitle>
          <CardDescription>{household.name}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm text-stone-500 mb-2">Members ({members.length}/2)</p>
            <ul className="space-y-2">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center gap-3 rounded-xl bg-stone-50 px-4 py-3"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-violet-400 text-xs font-semibold text-white">
                    {(m.profile.full_name || m.profile.email)
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-stone-900">
                      {m.profile.full_name || m.profile.email}
                    </p>
                    <p className="text-xs text-stone-400 capitalize">{m.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {members.length < 2 && (
            <div>
              <p className="text-sm text-stone-500 mb-2 flex items-center gap-1.5">
                <Copy className="h-4 w-4" />
                Invite your partner
              </p>
              <p className="text-sm text-stone-600 mb-3">
                Share this code so they can join your household during signup or onboarding.
              </p>
              <InviteCodeCopy code={household.invite_code} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
