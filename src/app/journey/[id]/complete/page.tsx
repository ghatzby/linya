"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PartyPopper, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShareRecap } from "@/components/linya/share-recap";
import {
  countStepsByType,
  getJourneyDuration,
} from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";
import type { FinalReflection } from "@/types/linya";

export default function CompleteJourneyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const getJourney = useLinyaStore((s) => s.getJourney);
  const getJourneySteps = useLinyaStore((s) => s.getJourneySteps);
  const getJourneyCheerers = useLinyaStore((s) => s.getJourneyCheerers);
  const intertwines = useLinyaStore((s) => s.intertwines);
  const gratitudeRequests = useLinyaStore((s) => s.gratitudeRequests);
  const completeJourney = useLinyaStore((s) => s.completeJourney);

  const journey = getJourney(id);
  if (!journey) notFound();

  const steps = getJourneySteps(id);
  const cheerers = getJourneyCheerers(id);
  const journeyIntertwines = intertwines.filter((i) => i.journeyId === id);
  const thanked = gratitudeRequests.filter(
    (g) => steps.some((s) => s.id === g.stepId) && g.fromUserId === journey.creatorId
  );

  const [phase, setPhase] = useState<"stats" | "reflection" | "done">("stats");
  const [reflection, setReflection] = useState<FinalReflection>({
    whereStarted: journey.startText,
    whereEnded: "",
    whatChanged: "",
    whatWasHard: "",
    whatHelped: "",
    whoToThank: "",
    whatLearned: "",
    whatsNext: "",
  });

  const handleComplete = (withReflection: boolean) => {
    if (withReflection) {
      setPhase("reflection");
    } else {
      completeJourney(id);
      setPhase("done");
    }
  };

  const handleSaveReflection = () => {
    completeJourney(id, reflection);
    setPhase("done");
  };

  if (phase === "done") {
    const completedJourney = getJourney(id)!;
    return (
      <div className="app-gradient min-h-screen px-4 py-8">
        <div className="mx-auto max-w-lg text-center">
          <Sparkles className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 font-display text-3xl font-bold text-stone-900">
            You reached the End.
          </h1>
          <p className="mt-2 text-stone-500">{journey.title}</p>
          <div className="mt-8">
            <ShareRecap journey={completedJourney} />
          </div>
          <Link href={`/journey/${id}`} className="mt-6 inline-block">
            <Button variant="secondary">View Journey</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "reflection") {
    const fields: { key: keyof FinalReflection; label: string }[] = [
      { key: "whereStarted", label: "Where I started" },
      { key: "whereEnded", label: "Where I ended" },
      { key: "whatChanged", label: "What changed" },
      { key: "whatWasHard", label: "What was hard" },
      { key: "whatHelped", label: "What helped" },
      { key: "whoToThank", label: "Who I want to thank" },
      { key: "whatLearned", label: "What I learned" },
      { key: "whatsNext", label: "What's next" },
    ];

    return (
      <div className="app-gradient min-h-screen px-4 py-8">
        <div className="mx-auto max-w-lg">
          <h1 className="font-display text-2xl font-bold text-stone-900">
            Final Reflection
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Optional but encouraged — capture what this Journey meant.
          </p>

          <Card className="mt-6">
            <CardContent className="space-y-4 p-6">
              {fields.map(({ key, label }) => (
                <div key={key}>
                  <Label>{label}</Label>
                  <Textarea
                    className="mt-1"
                    rows={2}
                    value={reflection[key]}
                    onChange={(e) =>
                      setReflection((r) => ({ ...r, [key]: e.target.value }))
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="mt-6 flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                completeJourney(id);
                setPhase("done");
              }}
            >
              Skip
            </Button>
            <Button className="flex-1" onClick={handleSaveReflection}>
              Save & Complete
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-gradient min-h-screen px-4 py-8">
      <div className="mx-auto max-w-lg text-center">
        <PartyPopper className="mx-auto h-12 w-12 text-amber-500" />
        <h1 className="mt-4 font-display text-3xl font-bold text-stone-900">
          You reached the End.
        </h1>
        <p className="mt-2 text-lg text-stone-600">{journey.title}</p>

        <Card className="mt-8 text-left">
          <CardContent className="grid grid-cols-2 gap-4 p-6">
            {[
              { label: "Duration", value: getJourneyDuration(journey) },
              { label: "Total Steps", value: steps.length },
              { label: "Big Steps", value: countStepsByType(steps, "big") },
              { label: "Milestones", value: countStepsByType(steps, "milestone") },
              { label: "Setbacks", value: countStepsByType(steps, "setback") },
              { label: "Restarts", value: countStepsByType(steps, "restart") },
              { label: "Pivots", value: countStepsByType(steps, "pivot") },
              { label: "Breakthroughs", value: countStepsByType(steps, "breakthrough") },
              { label: "Cheerers", value: cheerers.length },
              { label: "Intertwines", value: journeyIntertwines.length },
              { label: "People thanked", value: thanked.length },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-stone-800">{stat.value}</p>
                <p className="text-xs text-stone-400">{stat.label}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="mt-8 text-stone-600">
          Would you like to add a Final Reflection?
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={() => handleComplete(true)} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Add Final Reflection
          </Button>
          <Button variant="secondary" onClick={() => handleComplete(false)}>
            Complete without Reflection
          </Button>
        </div>

        <Link href={`/journey/${id}`} className="mt-6 inline-block">
          <Button variant="ghost" size="sm">
            Not yet — go back
          </Button>
        </Link>
      </div>
    </div>
  );
}
