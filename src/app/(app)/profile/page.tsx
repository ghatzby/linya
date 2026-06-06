"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JourneyCard } from "@/components/linya/journey-card";
import { UserAvatar } from "@/components/linya/user-avatar";
import { useLinyaStore } from "@/store/linya-store";

export default function ProfilePage() {
  const currentUser = useLinyaStore((s) => s.getCurrentUser());
  const getUserActiveJourneys = useLinyaStore((s) => s.getUserActiveJourneys);
  const getUserCompletedJourneys = useLinyaStore((s) => s.getUserCompletedJourneys);
  const getTouchedJourneys = useLinyaStore((s) => s.getTouchedJourneys);
  const getInspiredJourneys = useLinyaStore((s) => s.getInspiredJourneys);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const journeyCheerers = useLinyaStore((s) => s.journeyCheerers);

  const active = getUserActiveJourneys(currentUser.id);
  const completed = getUserCompletedJourneys(currentUser.id);
  const touched = getTouchedJourneys(currentUser.id);
  const inspired = getInspiredJourneys(currentUser.id);
  const featured = currentUser.featuredJourneyId
    ? getJourney(currentUser.featuredJourneyId)
    : active[0];

  const cheererCount = journeyCheerers.filter(
    (jc) =>
      !jc.removedAt &&
      active.some((j) => j.id === jc.journeyId) &&
      jc.userId !== currentUser.id
  ).length;

  return (
    <div>
      <div className="mb-8 flex items-start gap-4">
        <UserAvatar user={currentUser} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-bold text-stone-900">
            {currentUser.name}
          </h1>
          <p className="text-sm text-stone-400">@{currentUser.username}</p>
          <p className="mt-2 text-sm text-stone-600">{currentUser.bio}</p>
          {currentUser.showCheererCount && (
            <p className="mt-1 text-xs text-stone-400">
              {cheererCount} Cheerers across active Journeys
            </p>
          )}
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Journeys", value: active.length },
          { label: "Completed", value: completed.length },
          { label: "Journeys Inspired", value: inspired.length },
          { label: "Journeys Touched", value: touched.length },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-stone-800">{stat.value}</p>
              <p className="text-xs text-stone-400">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {featured && (
        <section className="mb-8">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
            Featured Journey
          </h2>
          <JourneyCard journey={featured} showCreator={false} />
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
          Active Journeys
        </h2>
        <div className="space-y-4">
          {active.map((j, i) => (
            <JourneyCard key={j.id} journey={j} showCreator={false} index={i} />
          ))}
        </div>
      </section>

      {completed.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
            Completed Journeys
          </h2>
          <div className="space-y-4">
            {completed.map((j, i) => (
              <JourneyCard key={j.id} journey={j} showCreator={false} index={i} />
            ))}
          </div>
        </section>
      )}

      {inspired.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
            Journeys I Inspired
          </h2>
          <div className="space-y-4">
            {inspired.map((j, i) => (
              <JourneyCard key={j.id} journey={j} index={i} />
            ))}
          </div>
        </section>
      )}

      {!currentUser.hideTouchedJourneys && touched.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
            Journeys I Touched
          </h2>
          <div className="space-y-4">
            {touched.map((j, i) => (
              <JourneyCard key={j.id} journey={j} index={i} />
            ))}
          </div>
        </section>
      )}

      <Link href={`/profile/${currentUser.username}`}>
        <Button variant="ghost" size="sm" className="gap-2">
          <Settings className="h-4 w-4" />
          View public profile
        </Button>
      </Link>
    </div>
  );
}
