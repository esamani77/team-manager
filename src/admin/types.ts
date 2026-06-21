import { DayOfWeek } from "@/wizard/types";

export interface TeamMember {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface AvailabilityRow {
  id: number;
  member_id: string;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
}

export interface MeetingPreferenceRow {
  id: number;
  member_id: string;
  preferred_day: DayOfWeek;
  start_time: string;
}
