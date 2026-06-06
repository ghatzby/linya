import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { ImportantDate, RecurrenceType } from "@/types/database";

export function getNextOccurrence(
  occasionDate: string,
  recurrence: RecurrenceType,
  from: Date = new Date()
): Date {
  const base = parseISO(occasionDate);
  const today = startOfDay(from);

  if (recurrence === "none") {
    return base;
  }

  let next = base;
  const advance = () => {
    switch (recurrence) {
      case "yearly":
        next = addYears(next, 1);
        break;
      case "monthly":
        next = addMonths(next, 1);
        break;
      case "weekly":
        next = addWeeks(next, 1);
        break;
    }
  };

  while (isBefore(next, today)) {
    advance();
  }

  return next;
}

export function getOccurrencesInRange(
  date: ImportantDate,
  rangeStart: Date,
  rangeEnd: Date
): Date[] {
  const occurrences: Date[] = [];
  const recurrence = date.recurrence;

  if (recurrence === "none") {
    const d = parseISO(date.occasion_date);
    if (
      isWithinInterval(d, { start: rangeStart, end: rangeEnd }) ||
      (d >= rangeStart && d <= rangeEnd)
    ) {
      occurrences.push(d);
    }
    return occurrences;
  }

  let current = getNextOccurrence(date.occasion_date, recurrence, rangeStart);

  while (current <= rangeEnd) {
    if (current >= rangeStart) {
      occurrences.push(current);
    }
    switch (recurrence) {
      case "yearly":
        current = addYears(current, 1);
        break;
      case "monthly":
        current = addMonths(current, 1);
        break;
      case "weekly":
        current = addWeeks(current, 1);
        break;
      default:
        return occurrences;
    }
  }

  return occurrences;
}

export function formatOccasionDate(dateStr: string): string {
  return format(parseISO(dateStr), "MMMM d, yyyy");
}

export function daysUntil(date: Date): number {
  const today = startOfDay(new Date());
  const target = startOfDay(date);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function categorizeDates(dates: ImportantDate[]) {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 0 });
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const upcoming: Array<{ date: ImportantDate; nextOccurrence: Date }> = [];
  const thisWeek: Array<{ date: ImportantDate; nextOccurrence: Date }> = [];
  const thisMonth: Array<{ date: ImportantDate; nextOccurrence: Date }> = [];
  const overdue: ImportantDate[] = [];
  const completed: ImportantDate[] = [];

  for (const d of dates) {
    if (d.status === "done") {
      completed.push(d);
      continue;
    }

    const next = getNextOccurrence(d.occasion_date, d.recurrence, now);
    const entry = { date: d, nextOccurrence: next };

    if (d.recurrence === "none" && isBefore(parseISO(d.occasion_date), startOfDay(now))) {
      overdue.push(d);
      continue;
    }

    upcoming.push(entry);

    if (next >= weekStart && next <= weekEnd) {
      thisWeek.push(entry);
    }
    if (next >= monthStart && next <= monthEnd) {
      thisMonth.push(entry);
    }
  }

  upcoming.sort(
    (a, b) => a.nextOccurrence.getTime() - b.nextOccurrence.getTime()
  );
  thisWeek.sort(
    (a, b) => a.nextOccurrence.getTime() - b.nextOccurrence.getTime()
  );
  thisMonth.sort(
    (a, b) => a.nextOccurrence.getTime() - b.nextOccurrence.getTime()
  );

  return { upcoming, thisWeek, thisMonth, overdue, completed };
}

export function getCalendarOccurrences(
  dates: ImportantDate[],
  year: number,
  month: number
): Map<string, ImportantDate[]> {
  const rangeStart = startOfMonth(new Date(year, month, 1));
  const rangeEnd = endOfMonth(rangeStart);
  const map = new Map<string, ImportantDate[]>();

  for (const date of dates) {
    const occurrences = getOccurrencesInRange(date, rangeStart, rangeEnd);
    for (const occ of occurrences) {
      const key = format(occ, "yyyy-MM-dd");
      const existing = map.get(key) ?? [];
      existing.push(date);
      map.set(key, existing);
    }
  }

  return map;
}

export function subtractOffset(
  occasionDate: Date,
  value: number,
  unit: "days" | "weeks" | "months"
): Date {
  switch (unit) {
    case "days":
      return addDays(occasionDate, -value);
    case "weeks":
      return addWeeks(occasionDate, -value);
    case "months":
      return addMonths(occasionDate, -value);
  }
}
