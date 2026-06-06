"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLinyaStore } from "@/store/linya-store";
import type {
  AdviceSetting,
  CheerSetting,
  CommentPermission,
  JourneyVisibility,
} from "@/types/linya";

export default function JourneySettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const updateJourneySettings = useLinyaStore((s) => s.updateJourneySettings);
  const getJourneyCheerers = useLinyaStore((s) => s.getJourneyCheerers);
  const removeCheerer = useLinyaStore((s) => s.removeCheerer);
  const currentUserId = useLinyaStore((s) => s.currentUserId);

  const journey = getJourney(id);
  if (!journey) notFound();
  if (journey.creatorId !== currentUserId) notFound();

  const cheerers = getJourneyCheerers(id).filter((u) => u.id !== currentUserId);

  return (
    <div className="app-gradient min-h-screen">
      <header className="mx-auto flex max-w-lg items-center px-4 py-4">
        <Link href={`/journey/${id}`}>
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-lg px-4 pb-12">
        <h1 className="font-display text-2xl font-bold text-stone-900">
          Journey Settings
        </h1>
        <p className="mt-1 text-sm text-stone-500">{journey.title}</p>

        <Card className="mt-6">
          <CardContent className="space-y-6 p-6">
            <div>
              <Label>Visibility</Label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["public", "private", "invite-only", "unlisted"] as JourneyVisibility[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => updateJourneySettings(id, { visibility: v })}
                    className={cn(
                      "rounded-lg border p-2 text-xs capitalize",
                      journey.visibility === v
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={journey.showCheererCount}
                  onChange={(e) =>
                    updateJourneySettings(id, { showCheererCount: e.target.checked })
                  }
                />
                Show Cheerer count
              </Label>
            </div>

            <div>
              <Label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={journey.allowComments}
                  onChange={(e) =>
                    updateJourneySettings(id, { allowComments: e.target.checked })
                  }
                />
                Allow comments
              </Label>
            </div>

            <div>
              <Label>Who can comment</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["everyone", "cheerers", "invited", "none"] as CommentPermission[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => updateJourneySettings(id, { commentPermission: p })}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs capitalize",
                      journey.commentPermission === p
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Advice</Label>
              <div className="mt-2 flex gap-2">
                {(["welcome", "off"] as AdviceSetting[]).map((a) => (
                  <button
                    key={a}
                    onClick={() => updateJourneySettings(id, { adviceSetting: a })}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-xs capitalize",
                      journey.adviceSetting === a
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {a === "welcome" ? "Advice welcome" : "Advice off"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Cheers</Label>
              <div className="mt-2 flex gap-2">
                {(["preset", "custom"] as CheerSetting[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => updateJourneySettings(id, { cheerSetting: c })}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-xs capitalize",
                      journey.cheerSetting === c
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {c === "preset" ? "Preset only" : "Allow custom Cheers"}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {cheerers.length > 0 && (
          <Card className="mt-6">
            <CardContent className="p-6">
              <h2 className="mb-4 font-semibold text-stone-800">Cheerers</h2>
              <p className="mb-4 text-xs text-stone-400">
                Removing a Cheerer is quiet — they won&apos;t be notified.
              </p>
              <div className="space-y-2">
                {cheerers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between rounded-lg bg-stone-50 p-3"
                  >
                    <span className="text-sm">{user.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-600"
                      onClick={() => removeCheerer(id, user.id)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
