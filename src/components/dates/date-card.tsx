"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Calendar, User } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  OCCASION_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  type ImportantDate,
  type Profile,
} from "@/types/database";

interface DateCardProps {
  date: ImportantDate & { creator?: Profile };
  nextOccurrence?: Date;
  index?: number;
}

export function DateCard({ date, nextOccurrence, index = 0 }: DateCardProps) {
  const displayDate = nextOccurrence
    ? format(nextOccurrence, "MMM d, yyyy")
    : date.occasion_date;

  const creatorName =
    date.creator?.full_name || date.creator?.email?.split("@")[0] || "Someone";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
    >
      <Link href={`/dates/${date.id}`}>
        <Card className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-rose-100/50 hover:-translate-y-0.5">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant={date.occasion_type}>
                    {OCCASION_LABELS[date.occasion_type]}
                  </Badge>
                  <Badge variant={date.priority}>
                    {PRIORITY_LABELS[date.priority]}
                  </Badge>
                  <Badge variant={date.status}>
                    {STATUS_LABELS[date.status]}
                  </Badge>
                </div>
                <h3 className="text-base font-semibold text-stone-900 truncate group-hover:text-rose-600 transition-colors">
                  {date.title}
                </h3>
                {date.recipient && (
                  <p className="text-sm text-stone-500 mt-0.5 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    {date.recipient}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                  <Calendar className="h-3.5 w-3.5 text-rose-400" />
                  {displayDate}
                </div>
                {date.recurrence !== "none" && (
                  <p className="text-xs text-stone-400 mt-0.5">Repeats yearly</p>
                )}
              </div>
            </div>
            {date.action_items && (
              <p className="mt-3 text-sm text-stone-600 line-clamp-1 border-t border-stone-100 pt-3">
                ✓ {date.action_items}
              </p>
            )}
            <p className="mt-2 text-xs text-stone-400">
              Added by {creatorName}
            </p>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
