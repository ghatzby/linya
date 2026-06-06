import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { Pencil, Bell, User, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { getNextOccurrence, daysUntil } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  OCCASION_LABELS,
  PRIORITY_LABELS,
  RECURRENCE_LABELS,
  STATUS_LABELS,
  type ImportantDate,
  type Profile,
  type Reminder,
} from "@/types/database";

interface PageProps {
  params: Promise<{ id: string }>;
}

function formatReminder(r: Reminder): string {
  if (r.offset_unit === "custom" && r.custom_send_at) {
    return format(new Date(r.custom_send_at), "MMM d, yyyy 'at' h:mm a");
  }
  if (r.offset_value && r.offset_unit && r.offset_unit !== "custom") {
    const unit = r.offset_unit === "days" ? "day" : r.offset_unit.slice(0, -1);
    const plural = r.offset_value > 1 ? `${r.offset_unit}` : unit;
    return `${r.offset_value} ${plural} before`;
  }
  return "Scheduled";
}

export default async function DateDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { household } = await getUserHousehold(supabase);
  if (!household) redirect("/onboarding");

  const { data: date } = await supabase
    .from("important_dates")
    .select("*, creator:profiles!important_dates_created_by_fkey(*), reminders(*)")
    .eq("id", id)
    .eq("household_id", household.id)
    .single();

  if (!date) notFound();

  const importantDate = date as ImportantDate & {
    creator: Profile;
    reminders: Reminder[];
  };
  const creator = importantDate.creator;
  const reminders = importantDate.reminders ?? [];
  const nextOccurrence = getNextOccurrence(
    importantDate.occasion_date,
    importantDate.recurrence
  );
  const days = daysUntil(nextOccurrence);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant={importantDate.occasion_type}>
              {OCCASION_LABELS[importantDate.occasion_type]}
            </Badge>
            <Badge variant={importantDate.priority}>
              {PRIORITY_LABELS[importantDate.priority]}
            </Badge>
            <Badge variant={importantDate.status}>
              {STATUS_LABELS[importantDate.status]}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            {importantDate.title}
          </h1>
          {importantDate.recipient && (
            <p className="text-stone-500 mt-1 flex items-center gap-1.5">
              <User className="h-4 w-4" />
              {importantDate.recipient}
            </p>
          )}
        </div>
        <Button variant="secondary" asChild>
          <Link href={`/dates/${id}/edit`}>
            <Pencil className="h-4 w-4" />
            Edit
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-violet-100">
              <Calendar className="h-6 w-6 text-rose-500" />
            </div>
            <div>
              <p className="text-lg font-semibold text-stone-900">
                {format(nextOccurrence, "EEEE, MMMM d, yyyy")}
              </p>
              <p className="text-sm text-stone-500">
                {RECURRENCE_LABELS[importantDate.recurrence]}
                {days >= 0 && ` · ${days === 0 ? "Today" : `${days} days away`}`}
              </p>
            </div>
          </div>

          {importantDate.action_items && (
            <div className="border-t border-stone-100 pt-4 mt-4">
              <p className="text-sm font-medium text-stone-700 mb-1">What to do</p>
              <p className="text-stone-600">{importantDate.action_items}</p>
            </div>
          )}

          {importantDate.notes && (
            <div className="border-t border-stone-100 pt-4 mt-4">
              <p className="text-sm font-medium text-stone-700 mb-1">Notes</p>
              <p className="text-stone-600 whitespace-pre-wrap">{importantDate.notes}</p>
            </div>
          )}

          <p className="text-xs text-stone-400 mt-4 pt-4 border-t border-stone-100">
            Added by {creator.full_name || creator.email}
          </p>
        </CardContent>
      </Card>

      {reminders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-5 w-5 text-rose-400" />
              Email reminders
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-2">
              {reminders.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center gap-3 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-700"
                >
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  {formatReminder(r)}
                </li>
              ))}
            </ul>
            <p className="text-xs text-stone-400 mt-3">
              Both household members receive these emails.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
