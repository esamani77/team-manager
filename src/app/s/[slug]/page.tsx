import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { SurveyWizard } from "@/wizard/SurveyWizard";
import { StepKey } from "@/wizard/types";

interface Survey {
  id: string;
  slug: string;
  title: string;
  creator_name: string;
  enabled_steps: StepKey[];
}

export default async function SurveyResponsePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data, error } = await supabase
    .from("surveys")
    .select("id, slug, title, creator_name, enabled_steps")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    notFound();
  }

  const survey = data as Survey;
  const firstStep =
    survey.enabled_steps.length > 0
      ? ({ workCapacity: 1, weeklyAvailability: 2, meetingPreference: 3 } as Record<StepKey, number>)[
          [...survey.enabled_steps].sort(
            (a, b) =>
              ({ workCapacity: 1, weeklyAvailability: 2, meetingPreference: 3 } as Record<StepKey, number>)[a] -
              ({ workCapacity: 1, weeklyAvailability: 2, meetingPreference: 3 } as Record<StepKey, number>)[b]
          )[0]
        ]
      : 1;

  return (
    <div>
      <div className="bg-zinc-950 pt-8 pb-0 text-center">
        <h1 className="text-lg font-mono font-bold text-emerald-400">{survey.title}</h1>
        <p className="text-xs text-zinc-500 mt-1">by {survey.creator_name}</p>
      </div>
      <SurveyWizard
        initialOverrides={{
          surveyId: survey.id,
          enabledSteps: survey.enabled_steps,
          step: firstStep,
        }}
      />
    </div>
  );
}
