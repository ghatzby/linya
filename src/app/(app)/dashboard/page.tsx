import Link from "next/link";
import { format } from "date-fns";
import { Plus, CalendarClock, AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { categorizeDates, daysUntil } from "@/lib/dates";
import { DateCard } from "@/components/dates/date-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ImportantDate, Profile } from "@/types/database";

async function getDates(householdId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("important_dates")
    .select("*, creator:profiles!important_dates_created_by_fkey(*)")
    .eq("household_id", householdId)
    .order("occasion_date", { ascending: true });

  return (data ?? []).map((d) => ({
    ...d,
    creator: d.creator as Profile,
  })) as (ImportantDate & { creator: Profile })[];
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { household } = await getUserHousehold(supabase);
  if (!household) return null;

  const dates = await getDates(household.id);
  const { upcoming, thisWeek, thisMonth, overdue, completed } =
    categorizeDates(dates);

  const nextUp = upcoming[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-rose-500 mb-1 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4" />
            Good to see you
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            Dashboard
          </h1>
          <p className="text-stone-500 mt-1">
            {upcoming.length} upcoming · {thisWeek.length} this week
          </p>
        </div>
        <Button asChild>
          <Link href="/dates/new">
            <Plus className="h-4 w-4" />
            Add Important Date
          </Link>
        </Button>
      </div>

      {nextUp && (
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-rose-500 to-violet-500 text-white shadow-xl shadow-rose-500/20">
          <CardContent className="p-6 sm:p-8">
            <p className="text-sm text-white/80 font-medium mb-2">Coming up next</p>
            <h2 className="text-2xl font-bold">{nextUp.date.title}</h2>
            {nextUp.date.recipient && (
              <p className="text-white/80 mt-1">For {nextUp.date.recipient}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-4">
              <span className="text-lg font-semibold">
                {format(nextUp.nextOccurrence, "EEEE, MMM d")}
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium">
                {daysUntil(nextUp.nextOccurrence) === 0
                  ? "Today!"
                  : `${daysUntil(nextUp.nextOccurrence)} days away`}
              </span>
            </div>
            {nextUp.date.action_items && (
              <p className="mt-4 text-white/90 text-sm">
                → {nextUp.date.action_items}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100">
              <CalendarClock className="h-6 w-6 text-rose-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{thisWeek.length}</p>
              <p className="text-sm text-stone-500">This week</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100">
              <CalendarClock className="h-6 w-6 text-violet-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{thisMonth.length}</p>
              <p className="text-sm text-stone-500">This month</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{completed.length}</p>
              <p className="text-sm text-stone-500">Completed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {overdue.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-stone-900">Overdue</h2>
          </div>
          <div className="grid gap-3">
            {overdue.map((date, i) => (
              <DateCard key={date.id} date={date} index={i} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-stone-900 mb-4">
          Upcoming dates
        </h2>
        {upcoming.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-stone-500 mb-4">No upcoming dates yet.</p>
              <Button asChild>
                <Link href="/dates/new">Add your first date</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {upcoming.slice(0, 6).map((entry, i) => (
              <DateCard
                key={entry.date.id}
                date={entry.date}
                nextOccurrence={entry.nextOccurrence}
                index={i}
              />
            ))}
          </div>
        )}
      </section>

      {completed.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-stone-900 mb-4">
            Recently completed
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {completed.slice(0, 4).map((date, i) => (
              <DateCard key={date.id} date={date} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
