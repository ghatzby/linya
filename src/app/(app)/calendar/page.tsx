import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { CalendarView } from "@/components/calendar/calendar-view";
import type { ImportantDate } from "@/types/database";

export default async function CalendarPage() {
  const supabase = await createClient();
  const { household } = await getUserHousehold(supabase);
  if (!household) redirect("/onboarding");

  const { data } = await supabase
    .from("important_dates")
    .select("*")
    .eq("household_id", household.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Calendar
        </h1>
        <p className="text-stone-500 mt-1">
          See all your important dates at a glance.
        </p>
      </div>
      <CalendarView dates={(data ?? []) as ImportantDate[]} />
    </div>
  );
}
