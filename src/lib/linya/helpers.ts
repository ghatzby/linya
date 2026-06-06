import type { Journey, Step, StepType, User } from "@/types/linya";

export function calcProgressPercent(
  current: number,
  start: number,
  target: number
): number {
  if (target === start) return 0;
  const pct = ((current - start) / (target - start)) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

export function formatMetric(journey: Journey): string {
  const { metricCurrentValue, metricTargetValue, metricUnit } = journey;
  if (metricUnit === "dollars") {
    return `$${metricCurrentValue.toLocaleString()} / $${metricTargetValue.toLocaleString()} saved`;
  }
  return `${metricCurrentValue} / ${metricTargetValue} ${metricUnit}`;
}

export function getStepTypeLabel(type: StepType): string {
  const labels: Record<StepType, string> = {
    beginning: "Beginning Step",
    normal: "Normal Step",
    big: "Big Step",
    milestone: "Milestone",
    setback: "Setback",
    restart: "Restart",
    pivot: "Pivot",
    breakthrough: "Breakthrough",
    final_reflection: "Final Reflection",
  };
  return labels[type];
}

export function getStepTypeColor(type: StepType): string {
  const colors: Record<StepType, string> = {
    beginning: "#94a3b8",
    normal: "#64748b",
    big: "#6366f1",
    milestone: "#f59e0b",
    setback: "#ef4444",
    restart: "#22c55e",
    pivot: "#a855f7",
    breakthrough: "#ec4899",
    final_reflection: "#0ea5e9",
  };
  return colors[type];
}

export function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDuration(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMs = endDate.getTime() - startDate.getTime();
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (days < 30) return `${days} days`;
  const months = Math.round(days / 30);
  return `${months} months`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function formatCheerers(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return `${names[0]} cheered this Step`;
  if (names.length === 2) return `${names[0]} and ${names[1]} cheered this Step`;
  return `${names[0]}, ${names[1]}, and ${names.length - 2} others cheered this Step`;
}

export function getUserInitials(user: User): string {
  return user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getJourneyDuration(journey: Journey): string {
  const end = journey.completedAt ?? new Date().toISOString();
  return formatDuration(journey.createdAt, end);
}

export function countStepsByType(steps: Step[], type: StepType): number {
  return steps.filter((s) => s.type === type).length;
}

export function trendingScore(journey: Journey, cheererCount: number, recentCheers: number): number {
  return (
    journey.progressPercent * 0.3 +
    cheererCount * 5 +
    recentCheers * 10 +
    (journey.status === "completed" ? 50 : 0) +
    stepsMilestoneBonus(journey)
  );
}

function stepsMilestoneBonus(journey: Journey): number {
  if (journey.progressPercent >= 75) return 20;
  if (journey.progressPercent >= 50) return 10;
  return 0;
}
