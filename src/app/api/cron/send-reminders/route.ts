import { NextRequest, NextResponse } from "next/server";
import {
  addHours,
  format,
  isWithinInterval,
  parseISO,
  startOfHour,
  subMinutes,
} from "date-fns";
import { createServiceClient } from "@/lib/supabase/server";
import { getNextOccurrence, subtractOffset } from "@/lib/dates";
import { sendReminderEmail } from "@/lib/email";
import type {
  ImportantDate,
  Profile,
  RecurrenceType,
  Reminder,
  ReminderUnit,
} from "@/types/database";

function getSendTime(
  reminder: Reminder,
  occurrenceDate: Date
): Date | null {
  if (reminder.offset_unit === "custom" && reminder.custom_send_at) {
    return parseISO(reminder.custom_send_at);
  }

  if (
    reminder.offset_value &&
    reminder.offset_unit &&
    reminder.offset_unit !== "custom"
  ) {
    const unit = reminder.offset_unit as "days" | "weeks" | "months";
    const sendDate = subtractOffset(
      occurrenceDate,
      reminder.offset_value,
      unit
    );
    return startOfHour(addHours(sendDate, 9));
  }

  return null;
}

function shouldSendNow(sendTime: Date, now: Date): boolean {
  const windowStart = subMinutes(now, 30);
  const windowEnd = addHours(now, 1);
  return isWithinInterval(sendTime, { start: windowStart, end: windowEnd });
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServiceClient();
  const now = new Date();
  let sent = 0;
  let skipped = 0;
  const errors: string[] = [];

  const { data: reminders, error: remindersError } = await supabase
    .from("reminders")
    .select(
      "*, important_date:important_dates(*, creator:profiles!important_dates_created_by_fkey(*))"
    )
    .eq("is_active", true);

  if (remindersError) {
    return NextResponse.json({ error: remindersError.message }, { status: 500 });
  }

  for (const reminder of reminders ?? []) {
    const importantDate = reminder.important_date as ImportantDate & {
      creator?: Profile;
    };
    if (!importantDate) continue;

    const occurrenceDate = getNextOccurrence(
      importantDate.occasion_date,
      importantDate.recurrence as RecurrenceType,
      now
    );

    const sendTime = getSendTime(reminder as Reminder, occurrenceDate);
    if (!sendTime || !shouldSendNow(sendTime, now)) {
      skipped++;
      continue;
    }

    const occurrenceKey = format(occurrenceDate, "yyyy-MM-dd");

    const { data: existing } = await supabase
      .from("sent_notifications")
      .select("id")
      .eq("reminder_id", reminder.id)
      .eq("occurrence_date", occurrenceKey)
      .maybeSingle();

    if (existing) {
      skipped++;
      continue;
    }

    const { data: members } = await supabase
      .from("household_members")
      .select("profile:profiles(*)")
      .eq("household_id", importantDate.household_id);

    const recipients = (members ?? [])
      .map((m) => {
        const p = m.profile;
        if (Array.isArray(p)) return p[0] as Profile | undefined;
        return p as Profile | undefined;
      })
      .filter((p): p is Profile => Boolean(p));

    const result = await sendReminderEmail({
      recipients,
      importantDate,
      occurrenceDate,
      appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    });

    if (!result.success) {
      errors.push(`${importantDate.title}: ${result.error}`);
      continue;
    }

    await supabase.from("sent_notifications").insert({
      reminder_id: reminder.id,
      important_date_id: importantDate.id,
      occurrence_date: occurrenceKey,
    });

    sent++;
  }

  return NextResponse.json({
    ok: true,
    sent,
    skipped,
    errors,
    checkedAt: now.toISOString(),
  });
}
