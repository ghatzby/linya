"use client";

import { useState } from "react";
import { JourneyCard } from "@/components/linya/journey-card";
import { JOURNEY_CATEGORIES } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useLinyaStore } from "@/store/linya-store";
import type { JourneyCategory } from "@/types/linya";

export default function ExplorePage() {
  const [selectedCategory, setSelectedCategory] = useState<JourneyCategory | null>(null);
  const getTrendingJourneys = useLinyaStore((s) => s.getTrendingJourneys);
  const getJourneysByCategory = useLinyaStore((s) => s.getJourneysByCategory);
  const journeys = useLinyaStore((s) => s.journeys);

  const trending = getTrendingJourneys().slice(0, 4);
  const recentlyCompleted = journeys
    .filter((j) => j.status === "completed" && j.visibility === "public")
    .slice(0, 2);
  const categoryJourneys = selectedCategory
    ? getJourneysByCategory(selectedCategory)
    : [];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-stone-900">Explore</h1>
      <p className="mt-1 text-sm text-stone-500">
        Discover inspiring public Journeys.
      </p>

      <section className="mt-8">
        <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
          Trending Journeys
        </h2>
        <div className="space-y-4">
          {trending.map((journey, i) => (
            <JourneyCard key={journey.id} journey={journey} index={i} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
          Categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {JOURNEY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() =>
                setSelectedCategory(selectedCategory === cat ? null : cat)
              }
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                selectedCategory === cat
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-stone-200 bg-white/60 text-stone-600 hover:bg-white"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {selectedCategory && (
          <div className="mt-4 space-y-4">
            {categoryJourneys.length === 0 ? (
              <p className="text-sm text-stone-400">
                No public Journeys in {selectedCategory} yet.
              </p>
            ) : (
              categoryJourneys.map((journey, i) => (
                <JourneyCard key={journey.id} journey={journey} index={i} />
              ))
            )}
          </div>
        )}
      </section>

      {recentlyCompleted.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
            Recently Completed
          </h2>
          <div className="space-y-4">
            {recentlyCompleted.map((journey, i) => (
              <JourneyCard key={journey.id} journey={journey} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
