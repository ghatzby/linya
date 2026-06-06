"use client";

import { useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCalendarOccurrences } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { ImportantDate } from "@/types/database";

const OCCASION_COLORS: Record<string, string> = {
  birthday: "bg-rose-400",
  anniversary: "bg-violet-400",
  appointment: "bg-blue-400",
  trip: "bg-amber-400",
  custom: "bg-stone-400",
};

interface CalendarViewProps {
  dates: ImportantDate[];
}

export function CalendarView({ dates }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const occurrences = getCalendarOccurrences(
    dates,
    currentMonth.getFullYear(),
    currentMonth.getMonth()
  );

  const selectedKey = selectedDay ? format(selectedDay, "yyyy-MM-dd") : null;
  const selectedDates = selectedKey ? occurrences.get(selectedKey) ?? [] : [];

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-stone-900">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="icon"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentMonth(new Date())}
            >
              Today
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div
              key={d}
              className="text-center text-xs font-medium text-stone-400 py-2"
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayDates = occurrences.get(key) ?? [];
            const inMonth = isSameMonth(day, currentMonth);
            const today = isToday(day);
            const selected = selectedDay && isSameDay(day, selectedDay);

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={cn(
                  "relative flex flex-col items-center rounded-xl p-2 min-h-[72px] transition-all",
                  inMonth ? "text-stone-800" : "text-stone-300",
                  selected && "bg-rose-50 ring-2 ring-rose-200",
                  !selected && "hover:bg-stone-50",
                  today && !selected && "bg-violet-50"
                )}
              >
                <span
                  className={cn(
                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                    today && "bg-gradient-to-br from-rose-500 to-violet-500 text-white"
                  )}
                >
                  {format(day, "d")}
                </span>
                <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                  {dayDates.slice(0, 3).map((d, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        OCCASION_COLORS[d.occasion_type]
                      )}
                    />
                  ))}
                  {dayDates.length > 3 && (
                    <span className="text-[10px] text-stone-400">
                      +{dayDates.length - 3}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <AnimatePresence mode="wait">
        {selectedDay && (
          <motion.div
            key={selectedKey}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-stone-900 mb-4">
                {format(selectedDay, "EEEE, MMMM d")}
              </h3>
              {selectedDates.length === 0 ? (
                <p className="text-sm text-stone-500">No occasions on this day.</p>
              ) : (
                <ul className="space-y-3">
                  {selectedDates.map((d) => (
                    <li key={d.id}>
                      <Link
                        href={`/dates/${d.id}`}
                        className="flex items-center gap-3 rounded-xl p-3 hover:bg-stone-50 transition-colors group"
                      >
                        <span
                          className={cn(
                            "h-3 w-3 rounded-full shrink-0",
                            OCCASION_COLORS[d.occasion_type]
                          )}
                        />
                        <div>
                          <p className="font-medium text-stone-900 group-hover:text-rose-600 transition-colors">
                            {d.title}
                          </p>
                          {d.recipient && (
                            <p className="text-sm text-stone-500">{d.recipient}</p>
                          )}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
