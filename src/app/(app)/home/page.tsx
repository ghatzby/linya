"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JourneyCard } from "@/components/linya/journey-card";
import { GratitudeBanner } from "@/components/linya/gratitude-banner";
import { getGreeting } from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";

export default function HomePage() {
  const currentUser = useLinyaStore((s) => s.getCurrentUser());
  const getUserActiveJourneys = useLinyaStore((s) => s.getUserActiveJourneys);
  const getUserCompletedJourneys = useLinyaStore((s) => s.getUserCompletedJourneys);

  const activeJourneys = getUserActiveJourneys(currentUser.id);
  const completedJourneys = getUserCompletedJourneys(currentUser.id).slice(0, 2);

  return (
    <div>
      <GratitudeBanner />

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-stone-500">{getGreeting()},</p>
          <h1 className="font-display text-2xl font-bold text-stone-900">
            {currentUser.name}
          </h1>
          <p className="mt-1 text-sm text-stone-400">
            How far have you come today?
          </p>
        </div>
        <Link href="/journey/new">
          <Button size="sm" className="gap-1.5 shrink-0">
            <Plus className="h-4 w-4" />
            Create Journey
          </Button>
        </Link>
      </div>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
          My Journeys
        </h2>
        {activeJourneys.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-200 bg-white/50 p-12 text-center">
            <p className="text-stone-500">Every change starts with a line.</p>
            <Link href="/journey/new" className="mt-4 inline-block">
              <Button>Create your first Journey</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeJourneys.map((journey, i) => (
              <JourneyCard
                key={journey.id}
                journey={journey}
                showCreator={false}
                index={i}
              />
            ))}
          </div>
        )}
      </section>

      {completedJourneys.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-600">
            Recently Completed
          </h2>
          <div className="space-y-4 opacity-80">
            {completedJourneys.map((journey, i) => (
              <JourneyCard
                key={journey.id}
                journey={journey}
                showCreator={false}
                index={i}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
