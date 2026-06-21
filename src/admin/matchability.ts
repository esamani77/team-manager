import { DAYS_OF_WEEK, DayOfWeek } from "@/wizard/types";
import { AvailabilityRow, MeetingPreferenceRow } from "./types";

const SLOT_MINUTES = 30;
const DEFAULT_START_MINUTES = 9 * 60;
const DEFAULT_END_MINUTES = 17 * 60;

export interface MatchSlot {
  day: DayOfWeek;
  time: string;
  availableMemberIds: string[];
  preferredMemberIds: string[];
}

export interface Matchability {
  times: string[];
  cells: Map<string, MatchSlot>;
}

export interface RankedPreference {
  day: DayOfWeek;
  time: string;
  count: number;
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function toTimeString(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function cellKey(day: DayOfWeek, time: string): string {
  return `${day}|${time}`;
}

export function computeMatchability(
  availabilities: AvailabilityRow[],
  preferences: MeetingPreferenceRow[]
): Matchability {
  let startMinutes = DEFAULT_START_MINUTES;
  let endMinutes = DEFAULT_END_MINUTES;

  if (availabilities.length > 0) {
    startMinutes = Math.floor(Math.min(...availabilities.map((a) => toMinutes(a.start_time))) / 60) * 60;
    endMinutes = Math.ceil(Math.max(...availabilities.map((a) => toMinutes(a.end_time))) / 60) * 60;
  }

  const times: string[] = [];
  for (let t = startMinutes; t < endMinutes; t += SLOT_MINUTES) {
    times.push(toTimeString(t));
  }

  const cells = new Map<string, MatchSlot>();
  for (const day of DAYS_OF_WEEK) {
    for (const time of times) {
      const slotStart = toMinutes(time);
      const slotEnd = slotStart + SLOT_MINUTES;

      const availableMemberIds = [
        ...new Set(
          availabilities
            .filter(
              (a) =>
                a.day_of_week === day &&
                toMinutes(a.start_time) <= slotStart &&
                toMinutes(a.end_time) >= slotEnd
            )
            .map((a) => a.member_id)
        ),
      ];

      const preferredMemberIds = preferences
        .filter((p) => p.preferred_day === day && toMinutes(p.start_time) === slotStart)
        .map((p) => p.member_id);

      cells.set(cellKey(day, time), { day, time, availableMemberIds, preferredMemberIds });
    }
  }

  return { times, cells };
}

export function fullTeamMatches(matchability: Matchability, totalMembers: number): MatchSlot[] {
  if (totalMembers === 0) return [];
  return [...matchability.cells.values()]
    .filter((slot) => slot.availableMemberIds.length === totalMembers)
    .sort(
      (a, b) =>
        DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day) || a.time.localeCompare(b.time)
    );
}

export function rankedMeetingPreferences(preferences: MeetingPreferenceRow[]): RankedPreference[] {
  const counts = new Map<string, RankedPreference>();
  for (const p of preferences) {
    const key = cellKey(p.preferred_day, p.start_time);
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { day: p.preferred_day, time: p.start_time, count: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}
