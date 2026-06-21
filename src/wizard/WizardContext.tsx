"use client";

import { createContext, useContext, useReducer, ReactNode } from "react";
import { DayOfWeek, StepKey, TimeBlock, WizardState } from "./types";

function buildStepSequence(enabledSteps: StepKey[]): number[] {
  const map: Record<StepKey, number> = {
    workCapacity: 1,
    weeklyAvailability: 2,
    meetingPreference: 3,
  };
  const content = enabledSteps.map((k) => map[k]).sort((a, b) => a - b);
  return [...content, 4, 5];
}

const DEFAULT_START = "09:00";

function defaultBlockForHours(hours: number): TimeBlock {
  const endHour = Math.min(23, 9 + hours);
  return { start: DEFAULT_START, end: `${String(endHour).padStart(2, "0")}:00` };
}

const initialState: WizardState = {
  step: 1,
  targetDays: 5,
  targetHoursPerDay: 8,
  activeDays: [],
  availability: {},
  meetingDay: null,
  meetingTime: null,
  name: "",
  email: "",
  submitting: false,
  submitError: null,
  submitted: false,
  surveyId: null,
  enabledSteps: ["workCapacity", "weeklyAvailability", "meetingPreference"],
};

type Action =
  | { type: "SET_MACRO"; targetDays: number; targetHoursPerDay: number }
  | { type: "TOGGLE_DAY"; day: DayOfWeek }
  | { type: "SET_DAY_BLOCKS"; day: DayOfWeek; blocks: TimeBlock[] }
  | { type: "COPY_TO_ALL"; sourceDay: DayOfWeek }
  | { type: "SET_MEETING_DAY"; day: DayOfWeek }
  | { type: "SET_MEETING_TIME"; time: string }
  | { type: "SET_IDENTITY"; name: string; email: string }
  | { type: "GO_TO_STEP"; step: number }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS" }
  | { type: "SUBMIT_ERROR"; error: string }
  | { type: "INIT_SURVEY"; surveyId: string; enabledSteps: StepKey[] };

function reducer(state: WizardState, action: Action): WizardState {
  switch (action.type) {
    case "SET_MACRO": {
      return {
        ...state,
        targetDays: action.targetDays,
        targetHoursPerDay: action.targetHoursPerDay,
      };
    }
    case "TOGGLE_DAY": {
      const isActive = state.activeDays.includes(action.day);
      const activeDays = isActive
        ? state.activeDays.filter((d) => d !== action.day)
        : [...state.activeDays, action.day];
      const availability = { ...state.availability };
      if (isActive) {
        delete availability[action.day];
      } else {
        availability[action.day] = [defaultBlockForHours(state.targetHoursPerDay)];
      }
      return { ...state, activeDays, availability };
    }
    case "SET_DAY_BLOCKS": {
      return {
        ...state,
        availability: { ...state.availability, [action.day]: action.blocks },
      };
    }
    case "COPY_TO_ALL": {
      const sourceBlocks = state.availability[action.sourceDay] ?? [];
      const availability = { ...state.availability };
      for (const day of state.activeDays) {
        availability[day] = sourceBlocks.map((b) => ({ ...b }));
      }
      return { ...state, availability };
    }
    case "SET_MEETING_DAY": {
      return { ...state, meetingDay: action.day, meetingTime: null };
    }
    case "SET_MEETING_TIME": {
      return { ...state, meetingTime: action.time };
    }
    case "SET_IDENTITY": {
      return { ...state, name: action.name, email: action.email };
    }
    case "GO_TO_STEP": {
      return { ...state, step: action.step };
    }
    case "NEXT_STEP": {
      const seq = buildStepSequence(state.enabledSteps);
      const idx = seq.indexOf(state.step);
      const next = idx >= 0 && idx < seq.length - 1 ? seq[idx + 1] : state.step;
      return { ...state, step: next };
    }
    case "PREV_STEP": {
      const seq = buildStepSequence(state.enabledSteps);
      const idx = seq.indexOf(state.step);
      const prev = idx > 0 ? seq[idx - 1] : state.step;
      return { ...state, step: prev };
    }
    case "INIT_SURVEY": {
      const seq = buildStepSequence(action.enabledSteps);
      return { ...state, surveyId: action.surveyId, enabledSteps: action.enabledSteps, step: seq[0] };
    }
    case "SUBMIT_START": {
      return { ...state, submitting: true, submitError: null };
    }
    case "SUBMIT_SUCCESS": {
      return { ...state, submitting: false, submitted: true };
    }
    case "SUBMIT_ERROR": {
      return { ...state, submitting: false, submitError: action.error };
    }
    default:
      return state;
  }
}

interface WizardContextValue {
  state: WizardState;
  dispatch: React.Dispatch<Action>;
}

const WizardContext = createContext<WizardContextValue | null>(null);

export function WizardProvider({
  children,
  initialOverrides,
}: {
  children: ReactNode;
  initialOverrides?: Partial<WizardState>;
}) {
  const merged = initialOverrides ? { ...initialState, ...initialOverrides } : initialState;
  const [state, dispatch] = useReducer(reducer, merged);
  return <WizardContext.Provider value={{ state, dispatch }}>{children}</WizardContext.Provider>;
}

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error("useWizard must be used within a WizardProvider");
  return ctx;
}
