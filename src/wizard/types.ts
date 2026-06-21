export type StepKey = "workCapacity" | "weeklyAvailability" | "meetingPreference";

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export interface TimeBlock {
  start: string; // "HH:MM"
  end: string; // "HH:MM"
}

export type AvailabilityMap = Partial<Record<DayOfWeek, TimeBlock[]>>;

export interface WizardState {
  step: number;
  targetDays: number;
  targetHoursPerDay: number;
  activeDays: DayOfWeek[];
  availability: AvailabilityMap;
  meetingDay: DayOfWeek | null;
  meetingTime: string | null;
  name: string;
  email: string;
  submitting: boolean;
  submitError: string | null;
  submitted: boolean;
  surveyId: string | null;
  enabledSteps: StepKey[];
}
