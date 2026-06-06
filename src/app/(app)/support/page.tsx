"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheerPicker } from "@/components/linya/cheer-picker";
import { JourneyLine } from "@/components/linya/journey-line";
import { UserAvatar } from "@/components/linya/user-avatar";
import { formatRelativeDate, getStepTypeLabel } from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";

export default function SupportPage() {
  const getSupportSteps = useLinyaStore((s) => s.getSupportSteps);
  const getUser = useLinyaStore((s) => s.getUser);
  const getJourneySteps = useLinyaStore((s) => s.getJourneySteps);
  const intertwines = useLinyaStore((s) => s.intertwines);

  const supportItems = getSupportSteps();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-stone-900">Support</h1>
      <p className="mt-1 text-sm text-stone-500">
        Show up for the journeys you&apos;re cheering.
      </p>

      {supportItems.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-stone-200 bg-white/50 p-12 text-center">
          <p className="text-stone-500">
            Cheer a Journey to see updates here.
          </p>
          <Link href="/explore" className="mt-4 inline-block">
            <Button variant="secondary">Explore Journeys</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {supportItems.map(({ step, journey }) => {
            const creator = getUser(journey.creatorId);
            const steps = getJourneySteps(journey.id);
            const journeyIntertwines = intertwines.filter(
              (i) => i.journeyId === journey.id
            );

            return (
              <Card key={step.id}>
                <CardContent className="p-5">
                  <div className="mb-3 flex items-center gap-2">
                    {creator && <UserAvatar user={creator} size="sm" />}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-stone-500">
                        <span className="font-medium text-stone-700">
                          {creator?.name}
                        </span>{" "}
                        added a Step to{" "}
                        <Link
                          href={`/journey/${journey.id}`}
                          className="font-medium text-amber-700 hover:underline"
                        >
                          {journey.title}
                        </Link>
                      </p>
                      <p className="text-xs text-stone-400">
                        {formatRelativeDate(step.createdAt)} ·{" "}
                        {getStepTypeLabel(step.type)}
                      </p>
                    </div>
                  </div>

                  <Link href={`/journey/${journey.id}/step/${step.id}`}>
                    <p className="text-base text-stone-800 hover:text-amber-800">
                      &ldquo;{step.body.length > 120 ? `${step.body.slice(0, 120)}…` : step.body}&rdquo;
                    </p>
                  </Link>

                  <div className="my-3">
                    <JourneyLine
                      steps={steps}
                      themeColor={journey.themeColor}
                      compact
                      intertwines={journeyIntertwines}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <CheerPicker
                      stepId={step.id}
                      allowCustom={step.cheerSetting === "custom"}
                      variant="compact"
                    />
                    {step.allowComments && (
                      <Link href={`/journey/${journey.id}/step/${step.id}`}>
                        <Button variant="ghost" size="sm" className="gap-1.5">
                          <MessageCircle className="h-4 w-4" />
                          Comment
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
