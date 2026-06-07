"use client";

import { useRef } from "react";
import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  countStepsByType,
  formatDuration,
  getJourneyDuration,
} from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";
import type { Journey } from "@/types/linya";
import { JourneyLine } from "./journey-line";

interface ShareRecapProps {
  journey: Journey;
}

export function ShareRecap({ journey }: ShareRecapProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const getJourneySteps = useLinyaStore((s) => s.getJourneySteps);
  const getJourneyCheerers = useLinyaStore((s) => s.getJourneyCheerers);
  const intertwines = useLinyaStore((s) => s.intertwines);

  const steps = getJourneySteps(journey.id);
  const cheerers = getJourneyCheerers(journey.id);
  const journeyIntertwines = intertwines.filter((i) => i.journeyId === journey.id);
  const finalReflection = steps.find((s) => s.type === "final_reflection");

  const setbacks = countStepsByType(steps, "setback");
  const restarts = countStepsByType(steps, "restart");
  const pivots = countStepsByType(steps, "pivot");

  const recapText = [
    formatDuration(journey.createdAt, journey.completedAt ?? new Date().toISOString()),
    `${steps.length} Steps`,
    setbacks > 0 ? `${setbacks} setback${setbacks > 1 ? "s" : ""}` : null,
    restarts > 0 ? `${restarts} restart${restarts > 1 ? "s" : ""}` : null,
    pivots > 0 ? `${pivots} pivot${pivots > 1 ? "s" : ""}` : null,
    "1 goal reached",
  ]
    .filter(Boolean)
    .join(" · ");

  const handleCopy = () => {
    const text = `${journey.title}\n${recapText}\n\nEvery change has a story. — Linya`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-4">
      <Card ref={cardRef} className="overflow-hidden">
        <CardContent className="p-8 text-center !pl-14">
          <p className="journal-date mb-1">Linya · completed entry</p>
          <div className="mb-2 text-3xl">{journey.icon}</div>
          <h2 className="font-display text-2xl font-bold text-ink">{journey.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{journey.goalText}</p>

          <div className="my-6">
            <JourneyLine
              steps={steps}
              themeColor={journey.themeColor}
              compact
              intertwines={journeyIntertwines}
            />
          </div>

          <p className="text-lg font-semibold" style={{ color: journey.themeColor }}>
            {recapText}
          </p>

          {finalReflection && (
            <blockquote className="mt-4 border-l-2 border-accent/40 pl-4 text-left text-sm italic text-ink-muted">
              &ldquo;{finalReflection.body.split("\n\n")[0]?.replace("Where I started: ", "")}&rdquo;
            </blockquote>
          )}

          <div className="social-muted mt-6 flex justify-center gap-6 text-xs">
            <span>{cheerers.length} Cheerers</span>
            <span>{journeyIntertwines.length} Intertwines</span>
            <span>{getJourneyDuration(journey)}</span>
          </div>

          <p className="mt-4 text-xs text-ink-faint">Every change has a story.</p>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1 gap-2" onClick={handleCopy}>
          <Copy className="h-4 w-4" />
          Copy recap
        </Button>
        <Button variant="secondary" className="flex-1 gap-2" disabled>
          <Download className="h-4 w-4" />
          Download image
        </Button>
      </div>
    </div>
  );
}
