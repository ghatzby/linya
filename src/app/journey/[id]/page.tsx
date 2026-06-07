"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CheerJourneyButton } from "@/components/linya/cheer-picker";
import { JourneyLine } from "@/components/linya/journey-line";
import { UserAvatar } from "@/components/linya/user-avatar";
import { VibeBadges } from "@/components/linya/vibe-badges";
import { formatMetric } from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";

export default function JourneyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const getJourneySteps = useLinyaStore((s) => s.getJourneySteps);
  const getJourneyCheerers = useLinyaStore((s) => s.getJourneyCheerers);
  const getUser = useLinyaStore((s) => s.getUser);
  const currentUserId = useLinyaStore((s) => s.currentUserId);
  const intertwines = useLinyaStore((s) => s.intertwines);

  const journey = getJourney(id);
  if (!journey) notFound();

  const steps = getJourneySteps(id);
  const cheerers = getJourneyCheerers(id);
  const creator = getUser(journey.creatorId);
  const isCreator = journey.creatorId === currentUserId;
  const journeyIntertwines = intertwines.filter((i) => i.journeyId === id);

  return (
    <div className="app-gradient min-h-screen pb-12">
      <header className="leather-header sticky top-0 z-40">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/home">
            <Button variant="ghost" size="sm" className="text-paper-aged hover:bg-leather-light/40 hover:text-paper">
              ← Home
            </Button>
          </Link>
          {isCreator && (
            <div className="flex gap-2">
              <Link href={`/journey/${id}/settings`}>
                <Button variant="ghost" size="icon" className="text-paper-aged hover:bg-leather-light/40">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="journal-page rounded-sm px-4 py-6 journal-page-padded sm:px-6">
        <div className="mb-6">
          <div className="flex items-start gap-3">
            <span className="text-3xl">{journey.icon}</span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-bold text-ink">
                {journey.title}
              </h1>
              <p className="text-sm text-ink-muted">Goal: {journey.goalText}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="default">{journey.category}</Badge>
                <Badge variant="default" className="capitalize">
                  {journey.visibility}
                </Badge>
              </div>
            </div>
          </div>

          <VibeBadges vibes={journey.vibes} className="mt-3" />

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
            <span className="font-semibold" style={{ color: journey.themeColor }}>
              {journey.progressPercent}% complete
            </span>
            <span>·</span>
            <span>{steps.length} Steps</span>
            {journey.showCheererCount && (
              <>
                <span>·</span>
                <span>{cheerers.length} Cheerers</span>
              </>
            )}
          </div>

          <p className="mt-1 text-sm text-ink-faint">{formatMetric(journey)}</p>

          {creator && (
            <div className="mt-3 flex items-center gap-2">
              <UserAvatar user={creator} size="sm" />
              <span className="text-sm text-ink-faint">by {creator.name}</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            {!isCreator && <CheerJourneyButton journeyId={id} />}
            {isCreator && (
              <>
                <Link href={`/journey/${id}/step/new`}>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Step
                  </Button>
                </Link>
                <Link href={`/journey/${id}/settings`}>
                  <Button variant="secondary" className="gap-2">
                    <Edit className="h-4 w-4" />
                    Edit Journey
                  </Button>
                </Link>
                {journey.progressPercent >= 90 && journey.status === "active" && (
                  <Link href={`/journey/${id}/complete`}>
                    <Button variant="secondary">Reach the End</Button>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="p-4 sm:p-6">
            <JourneyLine
              steps={steps}
              themeColor={journey.themeColor}
              interactive
              journeyId={id}
              intertwines={journeyIntertwines}
              showBubbles
            />
          </CardContent>
        </Card>

        {journeyIntertwines.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-3 font-display text-lg font-semibold text-ink">
              Intertwined with
            </h2>
            <div className="space-y-2">
              {journeyIntertwines.map((int) => {
                const user = getUser(int.toUserId);
                return (
                  <div
                    key={int.id}
                    className="flex items-center gap-3 rounded-sm bg-paper/90 p-3"
                  >
                    {user && <UserAvatar user={user} size="sm" />}
                    <div>
                      <p className="text-sm font-medium text-ink-muted">
                        {user?.name} — {int.reasonLabel}
                      </p>
                      {int.note && (
                        <p className="text-xs text-ink-faint">{int.note}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
        </div>
      </main>
    </div>
  );
}
