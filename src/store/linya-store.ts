"use client";

import { create } from "zustand";
import {
  CURRENT_USER_ID,
  cheers as initialCheers,
  comments as initialComments,
  gratitudeRequests as initialGratitude,
  inspiredBy as initialInspired,
  intertwines as initialIntertwines,
  journeyCheerers as initialCheerers,
  journeys as initialJourneys,
  steps as initialSteps,
  users as initialUsers,
} from "@/data/mock-data";
import { calcProgressPercent, generateId } from "@/lib/linya/helpers";
import type {
  Cheer,
  Comment,
  CreateJourneyInput,
  CreateStepInput,
  FinalReflection,
  GratitudeReason,
  GratitudeRequest,
  Intertwine,
  Journey,
  Step,
  User,
} from "@/types/linya";

interface LinyaState {
  currentUserId: string;
  users: User[];
  journeys: Journey[];
  steps: Step[];
  cheers: Cheer[];
  journeyCheerers: typeof initialCheerers;
  comments: Comment[];
  gratitudeRequests: GratitudeRequest[];
  intertwines: Intertwine[];
  inspiredBy: typeof initialInspired;

  getCurrentUser: () => User;
  getUser: (id: string) => User | undefined;
  getJourney: (id: string) => Journey | undefined;
  getJourneySteps: (journeyId: string) => Step[];
  getJourneyCheerers: (journeyId: string) => User[];
  isCheering: (journeyId: string, userId?: string) => boolean;
  getStepCheers: (stepId: string) => Cheer[];
  getStepComments: (stepId: string) => Comment[];
  getStepIntertwines: (stepId: string) => Intertwine[];
  getPendingGratitude: (userId?: string) => GratitudeRequest[];
  getSupportSteps: () => { step: Step; journey: Journey }[];
  getTrendingJourneys: () => Journey[];
  getJourneysByCategory: (category: string) => Journey[];
  getUserActiveJourneys: (userId: string) => Journey[];
  getUserCompletedJourneys: (userId: string) => Journey[];
  getTouchedJourneys: (userId: string) => Journey[];
  getInspiredJourneys: (userId: string) => Journey[];

  cheerJourney: (journeyId: string) => void;
  uncheerJourney: (journeyId: string) => void;
  cheerStep: (stepId: string, phrase: string, customText?: string) => void;
  addComment: (stepId: string, body: string, type: Comment["type"]) => void;
  createJourney: (input: CreateJourneyInput) => string;
  addStep: (journeyId: string, input: CreateStepInput) => string;
  thankSomeone: (stepId: string, toUserId: string, reason: GratitudeReason, note: string) => void;
  respondGratitude: (requestId: string, response: "accepted" | "private" | "remove_requested") => void;
  completeJourney: (journeyId: string, reflection?: FinalReflection) => void;
  removeCheerer: (journeyId: string, userId: string) => void;
  updateJourneySettings: (journeyId: string, settings: Partial<Journey>) => void;
  setFeaturedJourney: (journeyId: string) => void;
}

export const useLinyaStore = create<LinyaState>((set, get) => ({
  currentUserId: CURRENT_USER_ID,
  users: initialUsers,
  journeys: initialJourneys,
  steps: initialSteps,
  cheers: initialCheers,
  journeyCheerers: initialCheerers,
  comments: initialComments,
  gratitudeRequests: initialGratitude,
  intertwines: initialIntertwines,
  inspiredBy: initialInspired,

  getCurrentUser: () => get().users.find((u) => u.id === get().currentUserId)!,

  getUser: (id) => get().users.find((u) => u.id === id),

  getJourney: (id) => get().journeys.find((j) => j.id === id),

  getJourneySteps: (journeyId) =>
    get()
      .steps.filter((s) => s.journeyId === journeyId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),

  getJourneyCheerers: (journeyId) => {
    const cheererIds = get()
      .journeyCheerers.filter((jc) => jc.journeyId === journeyId && !jc.removedAt)
      .map((jc) => jc.userId);
    return get().users.filter((u) => cheererIds.includes(u.id));
  },

  isCheering: (journeyId, userId) => {
    const uid = userId ?? get().currentUserId;
    return get().journeyCheerers.some(
      (jc) => jc.journeyId === journeyId && jc.userId === uid && !jc.removedAt
    );
  },

  getStepCheers: (stepId) => get().cheers.filter((c) => c.stepId === stepId),

  getStepComments: (stepId) =>
    get()
      .comments.filter((c) => c.stepId === stepId && !c.hiddenAt)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),

  getStepIntertwines: (stepId) => get().intertwines.filter((i) => i.stepId === stepId),

  getPendingGratitude: (userId) => {
    const uid = userId ?? get().currentUserId;
    return get().gratitudeRequests.filter(
      (g) => g.toUserId === uid && g.status === "pending"
    );
  },

  getSupportSteps: () => {
    const cheeredJourneyIds = get()
      .journeyCheerers.filter(
        (jc) => jc.userId === get().currentUserId && !jc.removedAt
      )
      .map((jc) => jc.journeyId);

    const touchedJourneyIds = get()
      .intertwines.filter((i) => i.toUserId === get().currentUserId)
      .map((i) => i.journeyId);

    const relevantIds = new Set([...cheeredJourneyIds, ...touchedJourneyIds]);

    return get()
      .steps.filter((s) => {
        const journey = get().journeys.find((j) => j.id === s.journeyId);
        if (!journey) return false;
        if (journey.creatorId === get().currentUserId) return false;
        return relevantIds.has(s.journeyId);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((step) => ({
        step,
        journey: get().journeys.find((j) => j.id === step.journeyId)!,
      }));
  },

  getTrendingJourneys: () => {
    const publicJourneys = get().journeys.filter(
      (j) => j.visibility === "public" && j.creatorId !== get().currentUserId
    );
    return [...publicJourneys].sort((a, b) => {
      const aCheerers = get().journeyCheerers.filter(
        (jc) => jc.journeyId === a.id && !jc.removedAt
      ).length;
      const bCheerers = get().journeyCheerers.filter(
        (jc) => jc.journeyId === b.id && !jc.removedAt
      ).length;
      const score = (j: Journey, c: number) =>
        j.progressPercent * 0.3 + c * 5 + (j.status === "completed" ? 50 : 0);
      return score(b, bCheerers) - score(a, aCheerers);
    });
  },

  getJourneysByCategory: (category) =>
    get().journeys.filter(
      (j) => j.category === category && j.visibility === "public"
    ),

  getUserActiveJourneys: (userId) =>
    get().journeys.filter((j) => j.creatorId === userId && j.status === "active"),

  getUserCompletedJourneys: (userId) =>
    get().journeys.filter((j) => j.creatorId === userId && j.status === "completed"),

  getTouchedJourneys: (userId) => {
    const journeyIds = get()
      .intertwines.filter((i) => i.toUserId === userId)
      .map((i) => i.journeyId);
    return get().journeys.filter((j) => journeyIds.includes(j.id));
  },

  getInspiredJourneys: (userId) => {
    const journeyIds = get()
      .inspiredBy.filter((ib) => ib.sourceUserId === userId)
      .map((ib) => ib.newJourneyId);
    return get().journeys.filter((j) => journeyIds.includes(j.id));
  },

  cheerJourney: (journeyId) => {
    const userId = get().currentUserId;
    if (get().isCheering(journeyId, userId)) return;
    const newCheerer = {
      id: generateId("jc"),
      journeyId,
      userId,
      createdAt: new Date().toISOString(),
      removedAt: null,
    };
    set((state) => ({
      journeyCheerers: [...state.journeyCheerers, newCheerer],
    }));
  },

  uncheerJourney: (journeyId) => {
    set((state) => ({
      journeyCheerers: state.journeyCheerers.map((jc) =>
        jc.journeyId === journeyId && jc.userId === state.currentUserId && !jc.removedAt
          ? { ...jc, removedAt: new Date().toISOString() }
          : jc
      ),
    }));
  },

  cheerStep: (stepId, phrase, customText) => {
    const userId = get().currentUserId;
    const existing = get().cheers.find(
      (c) => c.stepId === stepId && c.userId === userId
    );
    if (existing) return;
    const cheer: Cheer = {
      id: generateId("ch"),
      userId,
      journeyId: null,
      stepId,
      type: "step",
      phrase,
      customText: customText ?? null,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ cheers: [...state.cheers, cheer] }));
  },

  addComment: (stepId, body, type) => {
    const comment: Comment = {
      id: generateId("cm"),
      stepId,
      userId: get().currentUserId,
      body,
      type,
      createdAt: new Date().toISOString(),
      hiddenAt: null,
    };
    set((state) => ({ comments: [...state.comments, comment] }));
  },

  createJourney: (input) => {
    const id = generateId("journey");
    const journey: Journey = {
      id,
      creatorId: get().currentUserId,
      title: input.title,
      description: input.goalText,
      category: input.category,
      type: input.type,
      goalText: input.goalText,
      startText: input.startText,
      endText: input.endText,
      metricType: input.metricType,
      metricStartValue: input.metricStartValue,
      metricCurrentValue: input.metricStartValue,
      metricTargetValue: input.metricTargetValue,
      metricUnit: input.metricUnit,
      progressPercent: 0,
      status: "active",
      visibility: input.visibility,
      vibes: input.vibes,
      themeColor: input.themeColor,
      icon: input.icon,
      coverImageUrl: null,
      allowComments: true,
      commentPermission: "cheerers",
      adviceSetting: input.vibes.includes("Advice Welcome") ? "welcome" : "off",
      cheerSetting: "preset",
      showCheererCount: true,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    const beginningStep: Step = {
      id: generateId("step"),
      journeyId: id,
      creatorId: get().currentUserId,
      title: "The Beginning",
      body: input.startText,
      type: "beginning",
      progressChanged: false,
      metricValueAfter: input.metricStartValue,
      mediaUrls: [],
      allowComments: true,
      adviceSetting: journey.adviceSetting,
      cheerSetting: "preset",
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      journeys: [...state.journeys, journey],
      steps: [...state.steps, beginningStep],
    }));
    return id;
  },

  addStep: (journeyId, input) => {
    const id = generateId("step");
    const journey = get().getJourney(journeyId);
    if (!journey) return id;

    let progressPercent = journey.progressPercent;
    let metricCurrentValue = journey.metricCurrentValue;

    if (input.progressChanged && input.metricValueAfter !== null) {
      metricCurrentValue = input.metricValueAfter;
      progressPercent = calcProgressPercent(
        metricCurrentValue,
        journey.metricStartValue,
        journey.metricTargetValue
      );
    }

    const step: Step = {
      id,
      journeyId,
      creatorId: get().currentUserId,
      title: input.title,
      body: input.body,
      type: input.type,
      progressChanged: input.progressChanged,
      metricValueAfter: input.metricValueAfter,
      mediaUrls: [],
      allowComments: input.allowComments,
      adviceSetting: input.adviceSetting,
      cheerSetting: input.cheerSetting,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      steps: [...state.steps, step],
      journeys: state.journeys.map((j) =>
        j.id === journeyId
          ? { ...j, progressPercent, metricCurrentValue }
          : j
      ),
    }));
    return id;
  },

  thankSomeone: (stepId, toUserId, reason, note) => {
    const step = get().steps.find((s) => s.id === stepId);
    if (!step) return;
    const request: GratitudeRequest = {
      id: generateId("gr"),
      stepId,
      fromUserId: get().currentUserId,
      toUserId,
      reasonLabel: reason,
      note,
      status: "pending",
      createdAt: new Date().toISOString(),
      respondedAt: null,
    };
    set((state) => ({
      gratitudeRequests: [...state.gratitudeRequests, request],
    }));
  },

  respondGratitude: (requestId, response) => {
    const request = get().gratitudeRequests.find((g) => g.id === requestId);
    if (!request) return;

    const statusMap = {
      accepted: "accepted" as const,
      private: "private" as const,
      remove_requested: "remove_requested" as const,
    };

    set((state) => {
      const updatedRequests = state.gratitudeRequests.map((g) =>
        g.id === requestId
          ? {
              ...g,
              status: statusMap[response],
              respondedAt: new Date().toISOString(),
            }
          : g
      );

      let newIntertwines = state.intertwines;
      if (response === "accepted") {
        const step = state.steps.find((s) => s.id === request.stepId);
        const intertwine: Intertwine = {
          id: generateId("int"),
          stepId: request.stepId,
          journeyId: step?.journeyId ?? "",
          fromUserId: request.fromUserId,
          toUserId: request.toUserId,
          reasonLabel: request.reasonLabel,
          note: request.note,
          createdAt: new Date().toISOString(),
        };
        newIntertwines = [...state.intertwines, intertwine];
      }

      return {
        gratitudeRequests: updatedRequests,
        intertwines: newIntertwines,
      };
    });
  },

  completeJourney: (journeyId, reflection) => {
    const journey = get().getJourney(journeyId);
    if (!journey) return;

    const steps = [...get().getJourneySteps(journeyId)];

    if (reflection) {
      const reflectionStep: Step = {
        id: generateId("step"),
        journeyId,
        creatorId: get().currentUserId,
        title: "Final Reflection",
        body: [
          reflection.whereStarted && `Where I started: ${reflection.whereStarted}`,
          reflection.whereEnded && `Where I ended: ${reflection.whereEnded}`,
          reflection.whatChanged && `What changed: ${reflection.whatChanged}`,
          reflection.whatWasHard && `What was hard: ${reflection.whatWasHard}`,
          reflection.whatHelped && `What helped: ${reflection.whatHelped}`,
          reflection.whoToThank && `Who I want to thank: ${reflection.whoToThank}`,
          reflection.whatLearned && `What I learned: ${reflection.whatLearned}`,
          reflection.whatsNext && `What's next: ${reflection.whatsNext}`,
        ]
          .filter(Boolean)
          .join("\n\n"),
        type: "final_reflection",
        progressChanged: true,
        metricValueAfter: journey.metricTargetValue,
        mediaUrls: [],
        allowComments: true,
        adviceSetting: "off",
        cheerSetting: "preset",
        createdAt: new Date().toISOString(),
      };
      steps.push(reflectionStep);
    }

    set((state) => ({
      journeys: state.journeys.map((j) =>
        j.id === journeyId
          ? {
              ...j,
              status: "completed" as const,
              progressPercent: 100,
              metricCurrentValue: j.metricTargetValue,
              completedAt: new Date().toISOString(),
            }
          : j
      ),
      steps: reflection
        ? [...state.steps, steps[steps.length - 1]]
        : state.steps,
    }));
  },

  removeCheerer: (journeyId, userId) => {
    set((state) => ({
      journeyCheerers: state.journeyCheerers.map((jc) =>
        jc.journeyId === journeyId && jc.userId === userId && !jc.removedAt
          ? { ...jc, removedAt: new Date().toISOString() }
          : jc
      ),
    }));
  },

  updateJourneySettings: (journeyId, settings) => {
    set((state) => ({
      journeys: state.journeys.map((j) =>
        j.id === journeyId ? { ...j, ...settings } : j
      ),
    }));
  },

  setFeaturedJourney: (journeyId) => {
    set((state) => ({
      users: state.users.map((u) =>
        u.id === state.currentUserId
          ? { ...u, featuredJourneyId: journeyId }
          : u
      ),
    }));
  },
}));
