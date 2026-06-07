import { cn } from "@/lib/utils";
import type { JourneyVibe } from "@/types/linya";

const vibeStyles: Record<JourneyVibe, string> = {
  "Gentle Support": "bg-paper-aged text-ink-muted border-paper-shadow",
  "Advice Welcome": "bg-paper-aged text-accent border-accent/20",
  "Celebrate With Me": "bg-paper-aged text-accent-warm border-accent-warm/20",
  "Hold Me Accountable": "bg-paper-aged text-ink border-paper-shadow",
  "Just Witness": "bg-paper-aged/60 text-ink-faint border-paper-shadow/60",
  "Hard Season": "bg-paper-aged text-ink-muted border-accent/15",
};

export function VibeBadges({
  vibes,
  compact = false,
  className,
}: {
  vibes: JourneyVibe[];
  compact?: boolean;
  className?: string;
}) {
  if (vibes.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {vibes.map((vibe) => (
        <span
          key={vibe}
          className={cn(
            "inline-flex items-center rounded-sm border px-2 py-0.5 font-display italic",
            compact ? "text-[10px]" : "text-xs",
            vibeStyles[vibe]
          )}
        >
          {vibe}
        </span>
      ))}
    </div>
  );
}
