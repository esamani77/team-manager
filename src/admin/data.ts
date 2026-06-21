import { supabase } from "@/lib/supabaseClient";
import { AvailabilityRow, MeetingPreferenceRow, TeamMember } from "./types";

export interface AdminData {
  members: TeamMember[];
  availabilities: AvailabilityRow[];
  preferences: MeetingPreferenceRow[];
}

export async function fetchAdminData(): Promise<AdminData> {
  const [membersRes, availabilitiesRes, preferencesRes] = await Promise.all([
    supabase.from("team_members").select("*").order("created_at", { ascending: false }),
    supabase.from("member_availabilities").select("*"),
    supabase.from("meeting_preferences").select("*"),
  ]);

  const error = membersRes.error ?? availabilitiesRes.error ?? preferencesRes.error;
  if (error) throw new Error(error.message);

  return {
    members: (membersRes.data ?? []) as TeamMember[],
    availabilities: (availabilitiesRes.data ?? []) as AvailabilityRow[],
    preferences: (preferencesRes.data ?? []) as MeetingPreferenceRow[],
  };
}

export async function fetchSurveyData(surveyId: string): Promise<AdminData> {
  const membersRes = await supabase
    .from("team_members")
    .select("*")
    .eq("survey_id", surveyId)
    .order("created_at", { ascending: false });

  if (membersRes.error) throw new Error(membersRes.error.message);

  const memberIds = (membersRes.data ?? []).map((m: TeamMember) => m.id);

  if (memberIds.length === 0) {
    return { members: [], availabilities: [], preferences: [] };
  }

  const [availabilitiesRes, preferencesRes] = await Promise.all([
    supabase.from("member_availabilities").select("*").in("member_id", memberIds),
    supabase.from("meeting_preferences").select("*").in("member_id", memberIds),
  ]);

  const error = availabilitiesRes.error ?? preferencesRes.error;
  if (error) throw new Error(error.message);

  return {
    members: (membersRes.data ?? []) as TeamMember[],
    availabilities: (availabilitiesRes.data ?? []) as AvailabilityRow[],
    preferences: (preferencesRes.data ?? []) as MeetingPreferenceRow[],
  };
}

export function groupByMember<T extends { member_id: string }>(rows: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const list = map.get(row.member_id) ?? [];
    list.push(row);
    map.set(row.member_id, list);
  }
  return map;
}
