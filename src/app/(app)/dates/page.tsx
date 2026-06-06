import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { getNextOccurrence } from "@/lib/dates";
import { DateCard } from "@/components/dates/date-card";
import { Button } from "@/components/ui/button";
import type { ImportantDate, Profile } from "@/types/database";

export default async function DatesPage() {
  const supabase = await createClient();
  const { household } = await getUserHousehold(supabase);
  if (!household) return null;

  const { data } = await supabase
    .from("important_dates")
    .select("*, creator:profiles!important_dates_created_by_fkey(*)")
    .eq("household_id", household.id)
    .order("occasion_date", { ascending: true });

  const dates = (data ?? []).map((d) => ({
    ...d,
    creator: d.creator as Profile,
    nextOccurrence: getNextOccurrence(d.occasion_date, d.recurrence),
  })) as (ImportantDate & { creator: Profile; nextOccurrence: Date })[];

  dates.sort((a, b) => a.nextOccurrence.getTime() - b.nextOccurrence.getTime());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Important Dates
          </h1>
          <p className="text-stone-500 mt-1">
            {dates.length} occasion{dates.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        <Button asChild>
          <Link href="/dates/new">
            <Plus className="h-4 w-4" />
            Add Date
          </Link>
        </Button>
      </div>

      {dates.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-stone-500 mb-4">
            No important dates yet. Add birthdays, anniversaries, and more.
          </p>
          <Button asChild>
            <Link href="/dates/new">Add your first date</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {dates.map((date, i) => (
            <DateCard
              key={date.id}
              date={date}
              nextOccurrence={date.nextOccurrence}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
