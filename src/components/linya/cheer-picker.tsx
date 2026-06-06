"use client";

import { useState } from "react";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatCheerers } from "@/lib/linya/helpers";
import { useLinyaStore } from "@/store/linya-store";
import { PRESET_CHEERS } from "@/types/linya";

interface CheerPickerProps {
  stepId: string;
  allowCustom?: boolean;
  variant?: "step" | "compact";
}

export function CheerPicker({ stepId, allowCustom = false, variant = "step" }: CheerPickerProps) {
  const [open, setOpen] = useState(false);
  const [customText, setCustomText] = useState("");
  const cheerStep = useLinyaStore((s) => s.cheerStep);
  const getStepCheers = useLinyaStore((s) => s.getStepCheers);
  const getUser = useLinyaStore((s) => s.getUser);
  const currentUserId = useLinyaStore((s) => s.currentUserId);

  const cheers = getStepCheers(stepId);
  const hasCheered = cheers.some((c) => c.userId === currentUserId);
  const cheererNames = cheers
    .map((c) => getUser(c.userId)?.name)
    .filter(Boolean) as string[];

  const handleCheer = (phrase: string, custom?: string) => {
    cheerStep(stepId, phrase, custom);
    setOpen(false);
    setCustomText("");
  };

  return (
    <div>
      <Button
        variant={hasCheered ? "default" : "secondary"}
        size={variant === "compact" ? "sm" : "default"}
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <Heart className={`h-4 w-4 ${hasCheered ? "fill-current" : ""}`} />
        Cheer
      </Button>

      {cheererNames.length > 0 && (
        <p className="mt-2 text-xs text-stone-500">
          {formatCheerers(cheererNames)}
        </p>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Send a Cheer
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-2 pt-2">
            {PRESET_CHEERS.map((phrase) => (
              <Button
                key={phrase}
                variant="secondary"
                className="justify-start"
                onClick={() => handleCheer(phrase)}
              >
                {phrase}
              </Button>
            ))}
            {allowCustom && (
              <div className="mt-2 space-y-2 border-t border-stone-100 pt-3">
                <p className="text-xs text-stone-500">Write your own Cheer</p>
                <Input
                  placeholder="Your words of support..."
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                />
                <Button
                  disabled={!customText.trim()}
                  onClick={() => handleCheer("Custom", customText)}
                  className="w-full"
                >
                  Send Cheer
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface CheerJourneyButtonProps {
  journeyId: string;
}

export function CheerJourneyButton({ journeyId }: CheerJourneyButtonProps) {
  const isCheering = useLinyaStore((s) => s.isCheering);
  const cheerJourney = useLinyaStore((s) => s.cheerJourney);
  const uncheerJourney = useLinyaStore((s) => s.uncheerJourney);
  const cheering = isCheering(journeyId);

  return (
    <Button
      variant={cheering ? "secondary" : "default"}
      onClick={() => (cheering ? uncheerJourney(journeyId) : cheerJourney(journeyId))}
      className="gap-2"
    >
      <Heart className={`h-4 w-4 ${cheering ? "fill-rose-500 text-rose-500" : ""}`} />
      {cheering ? "Cheering" : "Cheer this Journey"}
    </Button>
  );
}
