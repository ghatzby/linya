"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LinyaLogo } from "@/components/linya/linya-logo";
import { JOURNEY_CATEGORIES, JOURNEY_VIBES } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useLinyaStore } from "@/store/linya-store";
import type {
  CreateJourneyInput,
  JourneyCategory,
  JourneyType,
  JourneyVibe,
  JourneyVisibility,
  MetricType,
} from "@/types/linya";

const STEPS = [
  "What are you trying to change?",
  "Where do you want to end?",
  "How will you measure it?",
  "What is your Beg?",
  "Choose Journey type",
  "Choose visibility",
  "Choose Journey vibes",
  "Customize Journey",
  "Create Journey",
];

const THEME_COLORS = ["#6366f1", "#f97316", "#10b981", "#ec4899", "#a855f7", "#f59e0b", "#14b8a6"];
const ICONS = ["🚀", "💪", "📷", "💰", "🌸", "📚", "🎯", "✨", "🏃", "🎨"];

export default function CreateJourneyPage() {
  const router = useRouter();
  const createJourney = useLinyaStore((s) => s.createJourney);
  const [step, setStep] = useState(0);

  const [title, setTitle] = useState("");
  const [goalText, setGoalText] = useState("");
  const [metricType, setMetricType] = useState<MetricType>("number");
  const [metricStart, setMetricStart] = useState(0);
  const [metricTarget, setMetricTarget] = useState(100);
  const [metricUnit, setMetricUnit] = useState("steps");
  const [startText, setStartText] = useState("");
  const [endText, setEndText] = useState("");
  const [journeyType, setJourneyType] = useState<JourneyType>("solo");
  const [visibility, setVisibility] = useState<JourneyVisibility>("public");
  const [vibes, setVibes] = useState<JourneyVibe[]>([]);
  const [category, setCategory] = useState<JourneyCategory>("Personal Growth");
  const [themeColor, setThemeColor] = useState(THEME_COLORS[0]);
  const [icon, setIcon] = useState(ICONS[0]);

  const toggleVibe = (vibe: JourneyVibe) => {
    setVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  };

  const handleCreate = () => {
    const input: CreateJourneyInput = {
      title: title || goalText,
      goalText,
      startText,
      endText: endText || goalText,
      metricType,
      metricStartValue: metricStart,
      metricTargetValue: metricTarget,
      metricUnit,
      type: journeyType,
      visibility,
      vibes,
      category,
      themeColor,
      icon,
    };
    const id = createJourney(input);
    router.push(`/journey/${id}`);
  };

  const canNext = () => {
    switch (step) {
      case 0: return title.trim().length > 0;
      case 1: return goalText.trim().length > 0;
      case 2: return metricTarget > metricStart;
      case 3: return startText.trim().length > 0;
      default: return true;
    }
  };

  return (
    <div className="app-gradient min-h-screen">
      <header className="mx-auto flex max-w-lg items-center justify-between px-4 py-4">
        <Link href="/home">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <LinyaLogo size="sm" />
        <span className="text-xs text-stone-400">
          {step + 1}/{STEPS.length}
        </span>
      </header>

      <main className="mx-auto max-w-lg px-4 pb-12">
        {step === 0 && (
          <div className="animate-fade-up text-center">
            <Sparkles className="mx-auto mb-4 h-8 w-8 text-amber-500" />
            <p className="font-display text-lg text-stone-600">
              Every change starts with a line.
            </p>
          </div>
        )}

        <Card className="mt-6">
          <CardContent className="p-6">
            <h2 className="mb-6 font-display text-xl font-semibold text-stone-900">
              {STEPS[step]}
            </h2>

            {step === 0 && (
              <div className="space-y-3">
                <Label>What are you trying to change?</Label>
                <Input
                  placeholder="e.g. I want to build my first app"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
                <p className="text-xs text-stone-400">
                  This becomes your Journey title.
                </p>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <Label>Where do you want to end?</Label>
                <Input
                  placeholder="e.g. Launch an MVP"
                  value={goalText}
                  onChange={(e) => setGoalText(e.target.value)}
                />
                <Input
                  placeholder="End description (optional)"
                  value={endText}
                  onChange={(e) => setEndText(e.target.value)}
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(["number", "checklist", "habit", "date", "before_after", "custom"] as MetricType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setMetricType(t)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs capitalize",
                        metricType === t
                          ? "border-amber-300 bg-amber-50 text-amber-800"
                          : "border-stone-200 text-stone-600"
                      )}
                    >
                      {t.replace("_", "/")}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Start value</Label>
                    <Input
                      type="number"
                      value={metricStart}
                      onChange={(e) => setMetricStart(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Target value</Label>
                    <Input
                      type="number"
                      value={metricTarget}
                      onChange={(e) => setMetricTarget(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Unit</Label>
                  <Input
                    placeholder="e.g. features built, workouts, dollars"
                    value={metricUnit}
                    onChange={(e) => setMetricUnit(e.target.value)}
                  />
                </div>
                <p className="text-sm text-stone-500">
                  {metricStart} / {metricTarget} {metricUnit}
                </p>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <Label>What is your Beg?</Label>
                <Textarea
                  placeholder="e.g. I only have an idea."
                  value={startText}
                  onChange={(e) => setStartText(e.target.value)}
                  rows={3}
                />
                <p className="text-xs text-stone-400">
                  This creates your Beginning Step automatically.
                </p>
              </div>
            )}

            {step === 4 && (
              <div className="grid gap-3">
                {(["solo", "duo", "group"] as JourneyType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setJourneyType(t)}
                    disabled={t !== "solo"}
                    className={cn(
                      "rounded-xl border p-4 text-left capitalize transition-colors",
                      journeyType === t
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200",
                      t !== "solo" && "opacity-50"
                    )}
                  >
                    <span className="font-medium">{t}</span>
                    {t !== "solo" && (
                      <span className="ml-2 text-xs text-stone-400">
                        (coming soon)
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {step === 5 && (
              <div className="grid gap-2">
                {(["public", "private", "invite-only", "unlisted"] as JourneyVisibility[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => setVisibility(v)}
                    className={cn(
                      "rounded-xl border p-3 text-left capitalize",
                      visibility === v
                        ? "border-amber-300 bg-amber-50"
                        : "border-stone-200"
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}

            {step === 6 && (
              <div className="flex flex-wrap gap-2">
                {JOURNEY_VIBES.map((vibe) => (
                  <button
                    key={vibe}
                    onClick={() => toggleVibe(vibe)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs",
                      vibes.includes(vibe)
                        ? "border-amber-300 bg-amber-50 text-amber-800"
                        : "border-stone-200 text-stone-600"
                    )}
                  >
                    {vibe}
                  </button>
                ))}
              </div>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <div>
                  <Label>Category</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {JOURNEY_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs",
                          category === cat
                            ? "border-amber-300 bg-amber-50"
                            : "border-stone-200"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Icon</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ICONS.map((ic) => (
                      <button
                        key={ic}
                        onClick={() => setIcon(ic)}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl border text-xl",
                          icon === ic ? "border-amber-300 bg-amber-50" : "border-stone-200"
                        )}
                      >
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Theme color</Label>
                  <div className="mt-2 flex gap-2">
                    {THEME_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setThemeColor(c)}
                        className={cn(
                          "h-8 w-8 rounded-full border-2",
                          themeColor === c ? "border-stone-800" : "border-transparent"
                        )}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 8 && (
              <div className="space-y-4 text-center">
                <div className="text-4xl">{icon}</div>
                <h3 className="font-display text-xl font-semibold">{title}</h3>
                <p className="text-sm text-stone-500">{goalText}</p>
                <p className="text-xs text-stone-400">
                  Beg ──●──── End
                </p>
                <p className="text-sm text-stone-600">
                  Your Beginning Step will be created from your Beg.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-between">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              disabled={!canNext()}
              onClick={() => setStep((s) => s + 1)}
              className="gap-2"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleCreate} className="gap-2">
              Create Journey
              <Sparkles className="h-4 w-4" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
