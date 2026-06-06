"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Home, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { createHousehold, joinHousehold } from "@/lib/household";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function OnboardingForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join" | null>(null);
  const [householdName, setHouseholdName] = useState("Our Household");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const household = await createHousehold(supabase, householdName);

    if (!household) {
      setError("Failed to create household. Please try again.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const result = await joinHousehold(supabase, inviteCode);

    if (!result.success) {
      setError(result.error ?? "Failed to join household");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  if (!mode) {
    return (
      <div className="app-gradient min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-violet-500 shadow-xl shadow-rose-500/25">
                <Heart className="h-7 w-7 text-white fill-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-stone-900">Set up your household</h1>
            <p className="text-stone-600 mt-2">
              DateKeeper works best when shared. Connect with your partner.
            </p>
          </div>

          <div className="grid gap-4">
            <button
              type="button"
              onClick={() => setMode("create")}
              className={cn(
                "glass-card rounded-2xl p-6 text-left transition-all hover:shadow-lg hover:-translate-y-0.5 group"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 mb-4 group-hover:scale-105 transition-transform">
                <Home className="h-6 w-6 text-rose-500" />
              </div>
              <h3 className="font-semibold text-stone-900 text-lg">Create a household</h3>
              <p className="text-sm text-stone-500 mt-1">
                Start fresh and invite your partner with a code.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("join")}
              className={cn(
                "glass-card rounded-2xl p-6 text-left transition-all hover:shadow-lg hover:-translate-y-0.5 group"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 mb-4 group-hover:scale-105 transition-transform">
                <Users className="h-6 w-6 text-violet-500" />
              </div>
              <h3 className="font-semibold text-stone-900 text-lg">Join a household</h3>
              <p className="text-sm text-stone-500 mt-1">
                Enter the invite code your partner shared.
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-gradient min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>
            {mode === "create" ? "Create your household" : "Join a household"}
          </CardTitle>
          <CardDescription>
            {mode === "create"
              ? "You'll get an invite code to share with your partner."
              : "Ask your partner for their 8-character invite code."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={mode === "create" ? handleCreate : handleJoin}
            className="space-y-4"
          >
            {mode === "create" ? (
              <div className="space-y-2">
                <Label htmlFor="name">Household name</Label>
                <Input
                  id="name"
                  value={householdName}
                  onChange={(e) => setHouseholdName(e.target.value)}
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="code">Invite code</Label>
                <Input
                  id="code"
                  placeholder="ABCD1234"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  className="font-mono tracking-widest text-center text-lg"
                  required
                  maxLength={8}
                />
              </div>
            )}

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setMode(null)}
                disabled={loading}
              >
                Back
              </Button>
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? "Please wait..." : mode === "create" ? "Create" : "Join"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
