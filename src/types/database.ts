export type OccasionType =
  | "birthday"
  | "anniversary"
  | "appointment"
  | "trip"
  | "custom";

export type PriorityLevel = "low" | "medium" | "high";

export type TaskStatus = "not_started" | "planned" | "done";

export type RecurrenceType = "none" | "yearly" | "monthly" | "weekly";

export type ReminderUnit = "days" | "weeks" | "months" | "custom";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Household {
  id: string;
  name: string;
  invite_code: string;
  created_by: string | null;
  created_at: string;
}

export interface HouseholdMember {
  id: string;
  household_id: string;
  user_id: string;
  role: "owner" | "member";
  joined_at: string;
  profile?: Profile;
}

export interface ImportantDate {
  id: string;
  household_id: string;
  created_by: string;
  title: string;
  recipient: string | null;
  occasion_type: OccasionType;
  occasion_date: string;
  recurrence: RecurrenceType;
  notes: string | null;
  action_items: string | null;
  priority: PriorityLevel;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
  creator?: Profile;
  reminders?: Reminder[];
}

export interface Reminder {
  id: string;
  important_date_id: string;
  created_by: string;
  offset_value: number | null;
  offset_unit: ReminderUnit | null;
  custom_send_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ImportantDateWithCreator extends ImportantDate {
  creator: Profile;
}

export const OCCASION_LABELS: Record<OccasionType, string> = {
  birthday: "Birthday",
  anniversary: "Anniversary",
  appointment: "Appointment",
  trip: "Trip",
  custom: "Custom",
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  not_started: "Not started",
  planned: "Planned",
  done: "Done",
};

export const RECURRENCE_LABELS: Record<RecurrenceType, string> = {
  none: "Does not repeat",
  yearly: "Every year",
  monthly: "Every month",
  weekly: "Every week",
};

export const REMINDER_PRESETS = [
  { label: "1 month before", offset_value: 1, offset_unit: "months" as ReminderUnit },
  { label: "2 weeks before", offset_value: 2, offset_unit: "weeks" as ReminderUnit },
  { label: "1 week before", offset_value: 1, offset_unit: "weeks" as ReminderUnit },
  { label: "3 days before", offset_value: 3, offset_unit: "days" as ReminderUnit },
  { label: "1 day before", offset_value: 1, offset_unit: "days" as ReminderUnit },
  { label: "Custom date & time", offset_value: null, offset_unit: "custom" as ReminderUnit },
] as const;
