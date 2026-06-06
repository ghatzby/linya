export type JourneyType = "solo" | "duo" | "group";
export type JourneyStatus = "active" | "completed" | "paused";
export type JourneyVisibility = "public" | "private" | "invite-only" | "unlisted";
export type MetricType = "number" | "checklist" | "habit" | "date" | "before_after" | "custom";
export type StepType =
  | "beginning"
  | "normal"
  | "big"
  | "milestone"
  | "setback"
  | "restart"
  | "pivot"
  | "breakthrough"
  | "final_reflection";
export type CommentPermission = "everyone" | "cheerers" | "invited" | "none";
export type AdviceSetting = "welcome" | "off";
export type CheerSetting = "preset" | "custom";
export type CommentType = "support" | "advice" | "question";
export type GratitudeStatus = "pending" | "accepted" | "private" | "remove_requested";
export type JourneyCategory =
  | "Fitness"
  | "Healing"
  | "Career"
  | "Money"
  | "Creativity"
  | "Learning"
  | "Business"
  | "Relationships"
  | "Recovery"
  | "Travel"
  | "Community"
  | "Personal Growth";

export type JourneyVibe =
  | "Gentle Support"
  | "Advice Welcome"
  | "Celebrate With Me"
  | "Hold Me Accountable"
  | "Just Witness"
  | "Hard Season";

export type GratitudeReason =
  | "Inspired me"
  | "Helped me"
  | "Supported me"
  | "Worked with me"
  | "Taught me"
  | "Checked on me"
  | "Celebrated with me"
  | "Stayed with me";

export const PRESET_CHEERS = [
  "Keep going",
  "Proud of you",
  "I see your progress",
  "You got this",
  "Inspired",
  "Big step!",
  "I'm rooting for you",
] as const;

export type PresetCheer = (typeof PRESET_CHEERS)[number];

export interface User {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  bio: string;
  showCheererCount: boolean;
  featuredJourneyId: string | null;
  hideTouchedJourneys: boolean;
  createdAt: string;
}

export interface Journey {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  category: JourneyCategory;
  type: JourneyType;
  goalText: string;
  startText: string;
  endText: string;
  metricType: MetricType;
  metricStartValue: number;
  metricCurrentValue: number;
  metricTargetValue: number;
  metricUnit: string;
  progressPercent: number;
  status: JourneyStatus;
  visibility: JourneyVisibility;
  vibes: JourneyVibe[];
  themeColor: string;
  icon: string;
  coverImageUrl: string | null;
  allowComments: boolean;
  commentPermission: CommentPermission;
  adviceSetting: AdviceSetting;
  cheerSetting: CheerSetting;
  showCheererCount: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface Step {
  id: string;
  journeyId: string;
  creatorId: string;
  title: string;
  body: string;
  type: StepType;
  progressChanged: boolean;
  metricValueAfter: number | null;
  mediaUrls: string[];
  allowComments: boolean;
  adviceSetting: AdviceSetting;
  cheerSetting: CheerSetting;
  createdAt: string;
}

export interface Cheer {
  id: string;
  userId: string;
  journeyId: string | null;
  stepId: string | null;
  type: "journey" | "step";
  phrase: string;
  customText: string | null;
  createdAt: string;
}

export interface JourneyCheerer {
  id: string;
  journeyId: string;
  userId: string;
  createdAt: string;
  removedAt: string | null;
}

export interface Comment {
  id: string;
  stepId: string;
  userId: string;
  body: string;
  type: CommentType;
  createdAt: string;
  hiddenAt: string | null;
}

export interface GratitudeRequest {
  id: string;
  stepId: string;
  fromUserId: string;
  toUserId: string;
  reasonLabel: GratitudeReason;
  note: string;
  status: GratitudeStatus;
  createdAt: string;
  respondedAt: string | null;
}

export interface Intertwine {
  id: string;
  stepId: string;
  journeyId: string;
  fromUserId: string;
  toUserId: string;
  reasonLabel: GratitudeReason;
  note: string;
  createdAt: string;
}

export interface InspiredBy {
  id: string;
  sourceJourneyId: string;
  newJourneyId: string;
  sourceUserId: string;
  newUserId: string;
  createdAt: string;
}

export interface FinalReflection {
  whereStarted: string;
  whereEnded: string;
  whatChanged: string;
  whatWasHard: string;
  whatHelped: string;
  whoToThank: string;
  whatLearned: string;
  whatsNext: string;
}

export interface CreateJourneyInput {
  title: string;
  goalText: string;
  startText: string;
  endText: string;
  metricType: MetricType;
  metricStartValue: number;
  metricTargetValue: number;
  metricUnit: string;
  type: JourneyType;
  visibility: JourneyVisibility;
  vibes: JourneyVibe[];
  category: JourneyCategory;
  themeColor: string;
  icon: string;
}

export interface CreateStepInput {
  title: string;
  body: string;
  type: StepType;
  progressChanged: boolean;
  metricValueAfter: number | null;
  allowComments: boolean;
  adviceSetting: AdviceSetting;
  cheerSetting: CheerSetting;
}
