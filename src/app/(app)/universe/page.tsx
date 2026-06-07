"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { UniverseGraph } from "@/components/linya/universe-graph";
import { formatRelativeDate } from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";

export default function UniversePage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const intertwines = useLinyaStore((s) => s.intertwines);
  const currentUserId = useLinyaStore((s) => s.currentUserId);
  const getUser = useLinyaStore((s) => s.getUser);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const getJourneySteps = useLinyaStore((s) => s.getJourneySteps);

  const myIntertwines = intertwines.filter(
    (i) => i.fromUserId === currentUserId || i.toUserId === currentUserId
  );

  const selected = myIntertwines.find((i) => i.id === selectedId);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Universe</h1>
      <p className="mt-1 text-sm text-ink-muted">
        See how journeys intertwine.
      </p>

      <div className="mt-6">
        <UniverseGraph />
      </div>

      <section className="mt-8">
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">
          Your Intertwines
        </h2>
        {myIntertwines.length === 0 ? (
          <p className="text-sm text-ink-faint">
            Thank someone in a Step to start weaving connections.
          </p>
        ) : (
          <div className="space-y-3">
            {myIntertwines.map((int) => {
              const fromUser = getUser(int.fromUserId);
              const toUser = getUser(int.toUserId);
              const journey = getJourney(int.journeyId);
              const steps = journey ? getJourneySteps(journey.id) : [];
              const stepIndex = steps.findIndex((s) => s.id === int.stepId) + 1;

              return (
                <button
                  key={int.id}
                  onClick={() =>
                    setSelectedId(selectedId === int.id ? null : int.id)
                  }
                  className="w-full text-left"
                >
                  <Card
                    className={
                      selectedId === int.id
                        ? "journal-selected border"
                        : ""
                    }
                  >
                    <CardContent className="p-4">
                      <p className="text-sm text-ink-muted">
                        <span className="font-medium">{fromUser?.name}</span> and{" "}
                        <span className="font-medium">{toUser?.name}</span>{" "}
                        intertwined on Step {stepIndex || "?"} of{" "}
                        <span className="font-medium">{journey?.title}</span>
                      </p>
                      <p className="mt-1 text-xs text-ink-faint">
                        Reason: {int.reasonLabel} ·{" "}
                        {formatRelativeDate(int.createdAt)}
                      </p>

                      {selected?.id === int.id && int.note && (
                        <p className="mt-2 text-sm italic text-ink-muted">
                          &ldquo;{int.note}&rdquo;
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
