import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { fetchSurveyData, groupByMember } from "@/admin/data";
import {
  computeMatchability,
  fullTeamMatches,
  rankedMeetingPreferences,
} from "@/admin/matchability";
import { MatchabilityGrid } from "@/admin/components/MatchabilityGrid";
import { MemberRoster } from "@/admin/components/MemberRoster";
import { TopMatches } from "@/admin/components/TopMatches";
import { StepKey } from "@/wizard/types";

export const dynamic = "force-dynamic";

interface Survey {
  id: string;
  slug: string;
  title: string;
  creator_name: string;
  creator_email: string;
  enabled_steps: StepKey[];
  created_at: string;
}

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data: surveyData, error: surveyError } = await supabase
    .from("surveys")
    .select("*")
    .eq("slug", slug)
    .single();

  if (surveyError || !surveyData) {
    notFound();
  }

  const survey = surveyData as Survey;

  let data;
  let loadError: string | null = null;
  try {
    data = await fetchSurveyData(survey.id);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Failed to load results.";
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

  const shareUrl = `/s/${survey.slug}`;
  const showMatchability = survey.enabled_steps.includes("weeklyAvailability");
  const showTopMatches = survey.enabled_steps.includes("meetingPreference");

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-zinc-100">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-3">
          <div>
            <h1 className="text-2xl font-bold">{survey.title}</h1>
            <p className="text-sm text-zinc-400">
              Created by {survey.creator_name} &middot;{" "}
              {members.length} response{members.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-mono text-zinc-300">
            <span className="text-zinc-500 shrink-0">Share link:</span>
            <span className="truncate">{shareUrl}</span>
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto shrink-0 text-xs text-emerald-500 hover:text-emerald-300"
            >
              Open ↗
            </a>
          </div>
        </header>

        {showMatchability && (
          <section>
            <h2 className="mb-3 text-lg font-semibold">Team Matchability</h2>
            <MatchabilityGrid
              matchability={matchability}
              totalMembers={members.length}
              members={members}
            />
          </section>
        )}

        {showTopMatches && (
          <section>
            <TopMatches ranked={ranked} fullMatches={fullMatches} />
          </section>
        )}

        <section>
          <h2 className="mb-3 text-lg font-semibold">Respondents</h2>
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
