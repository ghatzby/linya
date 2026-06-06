import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { DateForm } from "@/components/dates/date-form";

export default async function NewDatePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { household } = await getUserHousehold(supabase);
  if (!household) redirect("/onboarding");

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Add Important Date
        </h1>
        <p className="text-stone-500 mt-1">
          Track a birthday, anniversary, or any occasion that matters.
        </p>
      </div>
      <DateForm householdId={household.id} userId={user.id} />
    </div>
  );
}
