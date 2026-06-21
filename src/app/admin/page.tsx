import { fetchAdminData, groupByMember } from "@/admin/data";
import {
  computeMatchability,
  fullTeamMatches,
  rankedMeetingPreferences,
} from "@/admin/matchability";
import { MatchabilityGrid } from "@/admin/components/MatchabilityGrid";
import { MemberRoster } from "@/admin/components/MemberRoster";
import { TopMatches } from "@/admin/components/TopMatches";
import { ExportPDFButton } from "@/admin/components/ExportPDFButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let data;
  let loadError: string | null = null;
  try {
    data = await fetchAdminData();
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load admin data.";
  }

  if (loadError || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-100">
        <p className="text-sm text-red-400">[ERROR]: {loadError}</p>
      </div>
    );
  }

  const { members, availabilities, preferences } = data;
  const availabilitiesByMember = groupByMember(availabilities);
  const preferenceByMember = new Map(preferences.map((p) => [p.member_id, p]));
  const matchability = computeMatchability(availabilities, preferences);
  const ranked = rankedMeetingPreferences(preferences);
  const fullMatches = fullTeamMatches(matchability, members.length);

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">RetroSync Admin</h1>
            <p className="text-sm text-zinc-400">
              {members.length} team member{members.length !== 1 ? "s" : ""} logged.
            </p>
          </div>
          <ExportPDFButton />
        </header>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Team Matchability</h2>
          <MatchabilityGrid matchability={matchability} totalMembers={members.length} members={members} />
        </section>

        <section>
          <TopMatches ranked={ranked} fullMatches={fullMatches} />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Team Roster</h2>
          <MemberRoster
            members={members}
            availabilitiesByMember={availabilitiesByMember}
            preferenceByMember={preferenceByMember}
          />
        </section>
      </div>
    </div>
  );
}
