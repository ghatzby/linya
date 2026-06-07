"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getStepTypeColor } from "@/lib/linya/helpers";
import type { Intertwine, Step } from "@/types/linya";
import { UserAvatar } from "./user-avatar";
import { useLinyaStore } from "@/store/linya-store";

interface JourneyLineProps {
  steps: Step[];
  themeColor: string;
  compact?: boolean;
  interactive?: boolean;
  journeyId?: string;
  intertwines?: Intertwine[];
  showBubbles?: boolean;
  className?: string;
}

function StepMarker({
  step,
  themeColor,
  compact,
  interactive,
  journeyId,
  intertwines,
  showBubbles,
  index,
}: {
  step: Step;
  themeColor: string;
  compact?: boolean;
  interactive?: boolean;
  journeyId?: string;
  intertwines: Intertwine[];
  showBubbles?: boolean;
  index: number;
}) {
  const getUser = useLinyaStore((s) => s.getUser);
  const color = getStepTypeColor(step.type);
  const size = compact ? 8 : step.type === "big" || step.type === "breakthrough" ? 16 : step.type === "milestone" || step.type === "final_reflection" ? 14 : 10;

  const yOffset = step.type === "setback" ? 12 : step.type === "restart" ? -8 : step.type === "pivot" ? 6 : 0;

  const marker = (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 300 }}
      className="relative flex flex-col items-center"
      style={{ transform: `translateY(${yOffset}px)` }}
    >
      {showBubbles && step.title && !compact && (
        <div
          className={cn(
            "absolute bottom-full mb-2 max-w-[120px] rounded-sm border border-paper-shadow bg-paper px-2.5 py-1.5 text-center font-display text-[10px] italic leading-tight text-ink-muted shadow-sm",
            index % 2 === 0 ? "-top-10" : "top-8"
          )}
        >
          {step.title.length > 40 ? `${step.title.slice(0, 40)}…` : step.title}
        </div>
      )}

      {step.type === "milestone" ? (
        <span className="text-lg" style={{ color }}>★</span>
      ) : step.type === "setback" ? (
        <div className="flex flex-col items-center">
          <div
            className="rounded-full"
            style={{ width: size, height: size, backgroundColor: color }}
          />
          <span className="mt-0.5 text-[10px] text-red-400">↘</span>
        </div>
      ) : step.type === "restart" ? (
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-emerald-500">↗</span>
          <div
            className="rounded-full"
            style={{ width: size, height: size, backgroundColor: color }}
          />
        </div>
      ) : step.type === "pivot" ? (
        <span className="text-sm" style={{ color }}>↻</span>
      ) : step.type === "breakthrough" ? (
        <div
          className="rounded-full"
          style={{
            width: size,
            height: size,
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}80, 0 0 0 2px white, 0 0 0 4px ${color}`,
          }}
        />
      ) : step.type === "final_reflection" ? (
        <span className="text-base" style={{ color }}>✦</span>
      ) : step.type === "beginning" ? (
        <div
          className="rounded-full border-2 bg-paper"
          style={{ width: size + 4, height: size + 4, borderColor: themeColor }}
        />
      ) : (
        <div
          className="rounded-full"
          style={{ width: size, height: size, backgroundColor: color }}
        />
      )}

      {intertwines.length > 0 && (
        <div className="absolute -right-1 -top-1 flex -space-x-1.5">
          {intertwines.slice(0, 3).map((int) => {
            const user = getUser(int.toUserId);
            if (!user) return null;
            return (
              <div key={int.id} className="ring-1 ring-paper rounded-full">
                <UserAvatar user={user} size="xs" />
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );

  if (interactive && journeyId) {
    return (
      <Link href={`/journey/${journeyId}/step/${step.id}`} className="group">
        <div className="px-1 transition-transform group-hover:scale-110">{marker}</div>
      </Link>
    );
  }

  return <div className="px-1">{marker}</div>;
}

export function JourneyLine({
  steps,
  themeColor,
  compact = false,
  interactive = false,
  journeyId,
  intertwines = [],
  showBubbles = false,
  className,
}: JourneyLineProps) {
  const sortedSteps = [...steps].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  return (
    <div className={cn("w-full overflow-x-auto pb-2", className)}>
      <div
        className={cn(
          "flex min-w-max items-center px-2",
          compact ? "gap-0 py-2" : "gap-0 py-6"
        )}
      >
        <span
          className={cn(
            "shrink-0 font-display italic text-ink-faint",
            compact ? "text-[10px] mr-1" : "text-xs mr-2"
          )}
        >
          Beg
        </span>

        {sortedSteps.map((step, index) => {
          const stepIntertwines = intertwines.filter((i) => i.stepId === step.id);
          const isLast = index === sortedSteps.length - 1;

          return (
            <div key={step.id} className="flex items-center">
              {index > 0 && (
                <svg
                  width={compact ? 24 : 40}
                  height={compact ? 16 : 24}
                  className="shrink-0"
                  aria-hidden
                >
                  <path
                    d={
                      step.type === "setback"
                        ? `M 0 ${compact ? 4 : 8} Q ${compact ? 12 : 20} ${compact ? 14 : 22} ${compact ? 24 : 40} ${compact ? 4 : 8}`
                        : step.type === "restart"
                          ? `M 0 ${compact ? 12 : 16} Q ${compact ? 12 : 20} ${compact ? 2 : 4} ${compact ? 24 : 40} ${compact ? 12 : 16}`
                          : `M 0 ${compact ? 8 : 12} L ${compact ? 24 : 40} ${compact ? 8 : 12}`
                    }
                    stroke={themeColor}
                    strokeWidth={compact ? 1.5 : 2.5}
                    strokeOpacity={0.65}
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              <StepMarker
                step={step}
                themeColor={themeColor}
                compact={compact}
                interactive={interactive}
                journeyId={journeyId}
                intertwines={stepIntertwines}
                showBubbles={showBubbles}
                index={index}
              />
              {isLast && (
                <svg
                  width={compact ? 24 : 40}
                  height={compact ? 16 : 24}
                  className="shrink-0"
                  aria-hidden
                >
                  <path
                    d={`M 0 ${compact ? 8 : 12} L ${compact ? 24 : 40} ${compact ? 8 : 12}`}
                    stroke={themeColor}
                    strokeWidth={compact ? 1.5 : 2}
                    strokeOpacity={0.25}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                </svg>
              )}
            </div>
          );
        })}

        <span
          className={cn(
            "shrink-0 font-display font-semibold italic",
            compact ? "text-[10px] ml-1" : "text-xs ml-2"
          )}
          style={{ color: themeColor }}
        >
          End
        </span>
      </div>
    </div>
  );
}
