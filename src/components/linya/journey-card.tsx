"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMetric } from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";
import type { Journey } from "@/types/linya";
import { JourneyLine } from "./journey-line";
import { UserAvatar } from "./user-avatar";
import { VibeBadges } from "./vibe-badges";

interface JourneyCardProps {
  journey: Journey;
  showCreator?: boolean;
  index?: number;
}

export function JourneyCard({ journey, showCreator = true, index = 0 }: JourneyCardProps) {
  const getJourneySteps = useLinyaStore((s) => s.getJourneySteps);
  const getJourneyCheerers = useLinyaStore((s) => s.getJourneyCheerers);
  const getUser = useLinyaStore((s) => s.getUser);
  const intertwines = useLinyaStore((s) => s.intertwines);

  const steps = getJourneySteps(journey.id);
  const cheerers = getJourneyCheerers(journey.id);
  const creator = getUser(journey.creatorId);
  const latestStep = steps[steps.length - 1];
  const journeyIntertwines = intertwines.filter((i) => i.journeyId === journey.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
    >
      <Card
        className="overflow-hidden transition-shadow hover:shadow-md"
        style={{
          borderColor: `${journey.themeColor}20`,
          background: `linear-gradient(135deg, white 0%, ${journey.themeColor}08 100%)`,
        }}
      >
        <CardContent className="p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-xl">{journey.icon}</span>
                <h3 className="truncate text-lg font-semibold text-stone-900">
                  {journey.title}
                </h3>
              </div>
              <p className="text-sm text-stone-500">{journey.goalText}</p>
            </div>
            {showCreator && creator && (
              <div className="flex shrink-0 items-center gap-1.5">
                <UserAvatar user={creator} size="sm" />
                <span className="text-xs text-stone-400">{creator.name}</span>
              </div>
            )}
          </div>

          <VibeBadges vibes={journey.vibes} compact className="mb-3" />

          <JourneyLine
            steps={steps}
            themeColor={journey.themeColor}
            compact
            intertwines={journeyIntertwines}
          />

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
            <span className="font-medium" style={{ color: journey.themeColor }}>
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

          <p className="mt-1 text-xs text-stone-400">{formatMetric(journey)}</p>

          {latestStep && (
            <p className="mt-3 line-clamp-2 text-sm text-stone-600">
              <span className="font-medium text-stone-400">Latest Step: </span>
              &ldquo;{latestStep.title}&rdquo;
            </p>
          )}

          <Link href={`/journey/${journey.id}`} className="mt-4 block">
            <Button variant="secondary" size="sm" className="w-full gap-2">
              View Journey
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}
