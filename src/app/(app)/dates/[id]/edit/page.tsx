import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { DateForm } from "@/components/dates/date-form";
import type { ImportantDate, Profile, Reminder } from "@/types/database";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditDatePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { household } = await getUserHousehold(supabase);
  if (!household) redirect("/onboarding");

  const { data: date } = await supabase
    .from("important_dates")
    .select("*, creator:profiles!important_dates_created_by_fkey(*), reminders(*)")
    .eq("id", id)
    .eq("household_id", household.id)
    .single();

  if (!date) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Edit Date
        </h1>
        <p className="text-stone-500 mt-1">{date.title}</p>
      </div>
      <DateForm
        householdId={household.id}
        userId={user.id}
        initialData={{
          ...(date as ImportantDate),
          creator: date.creator as Profile,
          reminders: (date.reminders ?? []) as Reminder[],
        }}
        mode="edit"
      />
    </div>
  );
}
