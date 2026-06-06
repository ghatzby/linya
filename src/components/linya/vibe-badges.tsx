import { cn } from "@/lib/utils";
import type { JourneyVibe } from "@/types/linya";

const vibeColors: Record<JourneyVibe, string> = {
  "Gentle Support": "bg-rose-50 text-rose-700 border-rose-100",
  "Advice Welcome": "bg-sky-50 text-sky-700 border-sky-100",
  "Celebrate With Me": "bg-amber-50 text-amber-700 border-amber-100",
  "Hold Me Accountable": "bg-violet-50 text-violet-700 border-violet-100",
  "Just Witness": "bg-stone-50 text-stone-600 border-stone-100",
  "Hard Season": "bg-orange-50 text-orange-700 border-orange-100",
};

interface VibeBadgesProps {
  vibes: JourneyVibe[];
  className?: string;
  compact?: boolean;
}

export function VibeBadges({ vibes, className, compact }: VibeBadgesProps) {
  if (vibes.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {vibes.map((vibe) => (
        <span
          key={vibe}
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium",
            compact ? "text-[10px]" : "text-xs",
            vibeColors[vibe]
          )}
        >
          {vibe}
        </span>
      ))}
    </div>
  );
}
