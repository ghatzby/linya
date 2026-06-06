"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { JourneyCard } from "@/components/linya/journey-card";
import { UserAvatar } from "@/components/linya/user-avatar";
import { useLinyaStore } from "@/store/linya-store";

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const users = useLinyaStore((s) => s.users);
  const getUserActiveJourneys = useLinyaStore((s) => s.getUserActiveJourneys);
  const getUserCompletedJourneys = useLinyaStore((s) => s.getUserCompletedJourneys);
  const getTouchedJourneys = useLinyaStore((s) => s.getTouchedJourneys);
  const getJourney = useLinyaStore((s) => s.getJourney);

  const user = users.find((u) => u.username === username);
  if (!user) notFound();

  const active = getUserActiveJourneys(user.id);
  const completed = getUserCompletedJourneys(user.id);
  const touched = getTouchedJourneys(user.id);
  const featured = user.featuredJourneyId
    ? getJourney(user.featuredJourneyId)
    : active[0];

  return (
    <div>
      <div className="mb-8 flex items-start gap-4">
        <UserAvatar user={user} size="lg" />
        <div>
          <h1 className="font-display text-2xl font-bold text-stone-900">
            {user.name}
          </h1>
          <p className="text-sm text-stone-400">@{user.username}</p>
          <p className="mt-2 text-sm text-stone-600">{user.bio}</p>
        </div>
      </div>

      {featured && (
        <section className="mb-8">
          <h2 className="mb-4 font-display text-lg font-semibold text-stone-800">
            Featured Journey
          </h2>
          <JourneyCard journey={featured} showCreator={false} />
        </section>
      )}

      {active.length > 0 && (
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
      )}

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

      {!user.hideTouchedJourneys && touched.length > 0 && (
        <section>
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
    </div>
  );
}
