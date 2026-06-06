"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Heart, Image, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GRATITUDE_REASONS } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useLinyaStore } from "@/store/linya-store";
import type { GratitudeReason, StepType } from "@/types/linya";

const STEP_TYPES: StepType[] = [
  "normal",
  "big",
  "milestone",
  "setback",
  "restart",
  "pivot",
  "breakthrough",
  "final_reflection",
];

export default function AddStepPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const getJourney = useLinyaStore((s) => s.getJourney);
  const addStep = useLinyaStore((s) => s.addStep);
  const thankSomeone = useLinyaStore((s) => s.thankSomeone);
  const users = useLinyaStore((s) => s.users);
  const currentUserId = useLinyaStore((s) => s.currentUserId);

  const journey = getJourney(id);
  if (!journey) notFound();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [stepType, setStepType] = useState<StepType>("normal");
  const [updateProgress, setUpdateProgress] = useState(false);
  const [metricValue, setMetricValue] = useState(journey.metricCurrentValue);
  const [thankOpen, setThankOpen] = useState(false);
  const [thankUserId, setThankUserId] = useState("");
  const [thankReason, setThankReason] = useState<GratitudeReason>("Supported me");
  const [thankNote, setThankNote] = useState("");
  const [pendingThanks, setPendingThanks] = useState<
    { userId: string; reason: GratitudeReason; note: string }[]
  >([]);

  const handleSubmit = () => {
    const stepId = addStep(id, {
      title,
      body,
      type: stepType,
      progressChanged: updateProgress,
      metricValueAfter: updateProgress ? metricValue : null,
      allowComments: journey.allowComments,
      adviceSetting: journey.adviceSetting,
      cheerSetting: journey.cheerSetting,
    });

    pendingThanks.forEach((t) => {
      thankSomeone(stepId, t.userId, t.reason, t.note);
    });

    router.push(`/journey/${id}/step/${stepId}`);
  };

  const addThank = () => {
    if (!thankUserId) return;
    setPendingThanks((p) => [
      ...p,
      { userId: thankUserId, reason: thankReason, note: thankNote },
    ]);
    setThankOpen(false);
    setThankUserId("");
    setThankNote("");
  };

  const otherUsers = users.filter((u) => u.id !== currentUserId);

  return (
    <div className="app-gradient min-h-screen">
      <header className="mx-auto flex max-w-lg items-center px-4 py-4">
        <Link href={`/journey/${id}`}>
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-lg px-4 pb-12">
        <h1 className="font-display text-2xl font-bold text-stone-900">Add Step</h1>
        <p className="mt-1 text-sm text-stone-500">{journey.title}</p>

        <Card className="mt-6">
          <CardContent className="space-y-5 p-6">
            <div>
              <Label>Step title</Label>
              <Input
                className="mt-1.5"
                placeholder="What happened?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <Label>Step story</Label>
              <Textarea
                className="mt-1.5"
                placeholder="Tell the story of this Step..."
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <div>
              <Label>Step type</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {STEP_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setStepType(t)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs capitalize",
                      stepType === t
                        ? "border-amber-300 bg-amber-50 text-amber-800"
                        : "border-stone-200 text-stone-600"
                    )}
                  >
                    {t.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex flex-1 flex-col items-center gap-2 rounded-xl border border-dashed border-stone-200 p-4 text-stone-400">
                <Image className="h-6 w-6" />
                <span className="text-xs">Add photo</span>
              </button>
              <button className="flex flex-1 flex-col items-center gap-2 rounded-xl border border-dashed border-stone-200 p-4 text-stone-400">
                <Video className="h-6 w-6" />
                <span className="text-xs">Add video</span>
              </button>
            </div>

            <div className="rounded-xl bg-stone-50 p-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={updateProgress}
                  onChange={(e) => setUpdateProgress(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-medium text-stone-700">
                  Update progress?
                </span>
              </label>
              {updateProgress && (
                <div className="mt-3">
                  <Label>New metric value</Label>
                  <Input
                    type="number"
                    className="mt-1"
                    value={metricValue}
                    onChange={(e) => setMetricValue(Number(e.target.value))}
                  />
                  <p className="mt-1 text-xs text-stone-400">
                    Target: {journey.metricTargetValue} {journey.metricUnit}
                  </p>
                </div>
              )}
            </div>

            <div>
              <Button
                variant="secondary"
                className="gap-2"
                onClick={() => setThankOpen(true)}
              >
                <Heart className="h-4 w-4" />
                Thank someone
              </Button>
              {pendingThanks.length > 0 && (
                <div className="mt-2 space-y-1">
                  {pendingThanks.map((t, i) => {
                    const user = users.find((u) => u.id === t.userId);
                    return (
                      <p key={i} className="text-xs text-stone-500">
                        {user?.name} — {t.reason}
                      </p>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Button
          className="mt-6 w-full"
          disabled={!title.trim() || !body.trim()}
          onClick={handleSubmit}
        >
          Save Step
        </Button>
      </main>

      <Dialog open={thankOpen} onOpenChange={setThankOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thank someone</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Choose Linya user</Label>
              <div className="mt-2 space-y-1">
                {otherUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setThankUserId(u.id)}
                    className={cn(
                      "w-full rounded-lg border p-2 text-left text-sm",
                      thankUserId === u.id
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {u.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Reason</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {GRATITUDE_REASONS.map((r) => (
                  <button
                    key={r}
                    onClick={() => setThankReason(r)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs",
                      thankReason === r
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Optional note</Label>
              <Textarea
                className="mt-1"
                value={thankNote}
                onChange={(e) => setThankNote(e.target.value)}
                rows={2}
              />
            </div>
            <Button onClick={addThank} disabled={!thankUserId} className="w-full">
              Send gratitude request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
