"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  OCCASION_LABELS,
  PRIORITY_LABELS,
  RECURRENCE_LABELS,
  REMINDER_PRESETS,
  STATUS_LABELS,
  type ImportantDate,
  type OccasionType,
  type PriorityLevel,
  type RecurrenceType,
  type Reminder,
  type ReminderUnit,
  type TaskStatus,
} from "@/types/database";
import { Bell, Plus, Trash2 } from "lucide-react";

interface ReminderInput {
  id?: string;
  offset_value: number | null;
  offset_unit: ReminderUnit;
  custom_send_at: string;
}

interface DateFormProps {
  householdId: string;
  userId: string;
  initialData?: ImportantDate & { reminders?: Reminder[] };
  mode?: "create" | "edit";
}

const defaultReminders: ReminderInput[] = [
  { offset_value: 1, offset_unit: "weeks", custom_send_at: "" },
  { offset_value: 1, offset_unit: "days", custom_send_at: "" },
];

export function DateForm({
  householdId,
  userId,
  initialData,
  mode = "create",
}: DateFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [recipient, setRecipient] = useState(initialData?.recipient ?? "");
  const [occasionType, setOccasionType] = useState<OccasionType>(
    initialData?.occasion_type ?? "birthday"
  );
  const [occasionDate, setOccasionDate] = useState(
    initialData?.occasion_date ?? ""
  );
  const [recurrence, setRecurrence] = useState<RecurrenceType>(
    initialData?.recurrence ?? "yearly"
  );
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [actionItems, setActionItems] = useState(initialData?.action_items ?? "");
  const [priority, setPriority] = useState<PriorityLevel>(
    initialData?.priority ?? "medium"
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialData?.status ?? "not_started"
  );
  const [reminders, setReminders] = useState<ReminderInput[]>(
    initialData?.reminders?.length
      ? initialData.reminders.map((r) => ({
          id: r.id,
          offset_value: r.offset_value,
          offset_unit: r.offset_unit ?? "days",
          custom_send_at: r.custom_send_at
            ? r.custom_send_at.slice(0, 16)
            : "",
        }))
      : defaultReminders
  );

  const addReminder = () => {
    setReminders([
      ...reminders,
      { offset_value: 3, offset_unit: "days", custom_send_at: "" },
    ]);
  };

  const removeReminder = (index: number) => {
    setReminders(reminders.filter((_, i) => i !== index));
  };

  const applyPreset = (index: number, presetIndex: number) => {
    const preset = REMINDER_PRESETS[presetIndex];
    const updated = [...reminders];
    updated[index] = {
      ...updated[index],
      offset_value: preset.offset_value,
      offset_unit: preset.offset_unit,
      custom_send_at: preset.offset_unit === "custom" ? updated[index].custom_send_at : "",
    };
    setReminders(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    const datePayload = {
      household_id: householdId,
      created_by: userId,
      title,
      recipient: recipient || null,
      occasion_type: occasionType,
      occasion_date: occasionDate,
      recurrence,
      notes: notes || null,
      action_items: actionItems || null,
      priority,
      status,
    };

    let dateId = initialData?.id;

    if (mode === "edit" && dateId) {
      const { error: updateError } = await supabase
        .from("important_dates")
        .update(datePayload)
        .eq("id", dateId);

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }

      await supabase.from("reminders").delete().eq("important_date_id", dateId);
    } else {
      const { data, error: insertError } = await supabase
        .from("important_dates")
        .insert(datePayload)
        .select()
        .single();

      if (insertError || !data) {
        setError(insertError?.message ?? "Failed to create date");
        setLoading(false);
        return;
      }
      dateId = data.id;
    }

    if (dateId && reminders.length > 0) {
      const reminderRows = reminders.map((r) => ({
        important_date_id: dateId!,
        created_by: userId,
        offset_value: r.offset_unit === "custom" ? null : r.offset_value,
        offset_unit: r.offset_unit,
        custom_send_at:
          r.offset_unit === "custom" && r.custom_send_at
            ? new Date(r.custom_send_at).toISOString()
            : null,
        is_active: true,
      }));

      const { error: reminderError } = await supabase
        .from("reminders")
        .insert(reminderRows);

      if (reminderError) {
        setError(reminderError.message);
        setLoading(false);
        return;
      }
    }

    router.push(`/dates/${dateId}`);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!initialData?.id || !confirm("Delete this important date?")) return;
    setLoading(true);
    const supabase = createClient();
    await supabase.from("important_dates").delete().eq("id", initialData.id);
    router.push("/dates");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Occasion details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Mom's Birthday"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipient">Person / Recipient</Label>
              <Input
                id="recipient"
                placeholder="John's Mom"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Occasion type</Label>
              <Select
                value={occasionType}
                onValueChange={(v) => setOccasionType(v as OccasionType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCASION_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={occasionDate}
                onChange={(e) => setOccasionDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Recurrence</Label>
              <Select
                value={recurrence}
                onValueChange={(v) => setRecurrence(v as RecurrenceType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RECURRENCE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as PriorityLevel)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as TaskStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="action">What needs to be done</Label>
            <Input
              id="action"
              placeholder="Buy flowers, call her, book dinner..."
              value={actionItems}
              onChange={(e) => setActionItems(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes & details</Label>
            <Textarea
              id="notes"
              placeholder="Gift ideas, restaurant preferences, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-accent/70" />
            <CardTitle>Email reminders</CardTitle>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={addReminder}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-stone-500">
            Both household members will receive email reminders at the scheduled times.
          </p>
          {reminders.map((reminder, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-xl border border-stone-100 bg-stone-50/50 p-4"
            >
              <div className="flex flex-wrap gap-2">
                {REMINDER_PRESETS.map((preset, pi) => (
                  <button
                    key={pi}
                    type="button"
                    onClick={() => applyPreset(index, pi)}
                    className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:border-accent/30 hover:bg-paper-aged hover:text-accent transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              {reminder.offset_unit === "custom" ? (
                <div className="space-y-2">
                  <Label>Custom send date & time</Label>
                  <Input
                    type="datetime-local"
                    value={reminder.custom_send_at}
                    onChange={(e) => {
                      const updated = [...reminders];
                      updated[index].custom_send_at = e.target.value;
                      setReminders(updated);
                    }}
                  />
                </div>
              ) : (
                <div className="flex gap-3 items-end">
                  <div className="space-y-2 flex-1">
                    <Label>Send</Label>
                    <Input
                      type="number"
                      min={1}
                      value={reminder.offset_value ?? ""}
                      onChange={(e) => {
                        const updated = [...reminders];
                        updated[index].offset_value = parseInt(e.target.value) || 1;
                        setReminders(updated);
                      }}
                    />
                  </div>
                  <div className="space-y-2 flex-1">
                    <Label>Unit</Label>
                    <Select
                      value={reminder.offset_unit}
                      onValueChange={(v) => {
                        const updated = [...reminders];
                        updated[index].offset_unit = v as ReminderUnit;
                        setReminders(updated);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="days">Days before</SelectItem>
                        <SelectItem value="weeks">Weeks before</SelectItem>
                        <SelectItem value="months">Months before</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeReminder(index)}
                    disabled={reminders.length === 1}
                  >
                    <Trash2 className="h-4 w-4 text-stone-400" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</p>
      )}

      <div className="flex gap-3 justify-end">
        {mode === "edit" && (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            Delete
          </Button>
        )}
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : mode === "edit" ? "Save changes" : "Create date"}
        </Button>
      </div>
    </form>
  );
}
