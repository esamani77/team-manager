"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { isValidEmail, isValidName } from "@/lib/validation";
import { RetroTerminalShell } from "@/wizard/components/RetroTerminalShell";
import { StepKey } from "@/wizard/types";

const STEP_OPTIONS: { key: StepKey; label: string; description: string }[] = [
  {
    key: "workCapacity",
    label: "Work Capacity",
    description: "Target days per week and hours per day",
  },
  {
    key: "weeklyAvailability",
    label: "Weekly Availability",
    description: "Day-by-day time blocks",
  },
  {
    key: "meetingPreference",
    label: "Meeting Preference",
    description: "Preferred meeting day and time slot",
  },
];

export function SurveyCreator() {
  const [title, setTitle] = useState("Team Availability Survey");
  const [creatorName, setCreatorName] = useState("");
  const [creatorEmail, setCreatorEmail] = useState("");
  const [enabledSteps, setEnabledSteps] = useState<StepKey[]>([
    "workCapacity",
    "weeklyAvailability",
    "meetingPreference",
  ]);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ slug: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const nameValid = isValidName(creatorName);
  const emailValid = isValidEmail(creatorEmail);
  const stepsValid = enabledSteps.length > 0;
  const canSubmit = nameValid && emailValid && stepsValid && !submitting;

  function toggleStep(key: StepKey) {
    setEnabledSteps((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  async function handleCreate() {
    setTouched(true);
    if (!nameValid || !emailValid || !stepsValid) return;

    setSubmitting(true);
    setError(null);

    const { data, error: rpcError } = await supabase.rpc("create_survey", {
      p_title: title.trim(),
      p_creator_name: creatorName.trim(),
      p_creator_email: creatorEmail.trim(),
      p_enabled_steps: enabledSteps,
    });

    setSubmitting(false);

    if (rpcError) {
      setError(rpcError.message);
      return;
    }

    setResult({ slug: (data as { slug: string }).slug });
  }

  if (result) {
    const shareUrl = `${window.location.origin}/s/${result.slug}`;
    const resultsUrl = `${window.location.origin}/results/${result.slug}`;

    return (
      <div className="flex min-h-screen flex-col items-center gap-6 bg-zinc-950 py-10">
        <RetroTerminalShell>
          <div className="space-y-4">
            <p className="text-emerald-300 font-bold">&gt; SURVEY CREATED. LINK GENERATED.</p>
            <div className="space-y-1">
              <p className="text-xs text-zinc-400">SHARE THIS LINK WITH RESPONDENTS:</p>
              <div className="rounded border border-emerald-700 bg-zinc-950 px-3 py-2 text-sm break-all">
                {shareUrl}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(shareUrl)}
                className="mt-1 text-xs text-emerald-500 hover:text-emerald-300"
              >
                [ COPY TO CLIPBOARD ]
              </button>
            </div>
            <div className="flex gap-4 pt-2">
              <a
                href={resultsUrl}
                className="rounded border border-emerald-500 px-4 py-2 text-sm hover:bg-emerald-500/10"
              >
                View Results →
              </a>
              <button
                onClick={() => {
                  setResult(null);
                  setTouched(false);
                  setCreatorName("");
                  setCreatorEmail("");
                  setTitle("Team Availability Survey");
                  setEnabledSteps(["workCapacity", "weeklyAvailability", "meetingPreference"]);
                }}
                className="rounded border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
              >
                Create Another
              </button>
            </div>
          </div>
        </RetroTerminalShell>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center gap-6 bg-zinc-950 py-10">
      <div className="w-full max-w-2xl rounded-md border border-zinc-800 bg-zinc-900 p-6 text-zinc-100">
        <h1 className="mb-1 text-xl font-bold font-mono">Create a Survey</h1>
        <p className="mb-6 text-sm text-zinc-400">
          Choose which steps to include, then share the link with your team.
        </p>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-mono mb-1">Survey Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-black px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-mono mb-1">Your Name</label>
            <input
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-black px-3 py-2 text-sm"
            />
            {touched && !nameValid && (
              <p className="mt-1 text-xs text-red-400">Name is required.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-mono mb-1">Your Email</label>
            <input
              value={creatorEmail}
              onChange={(e) => setCreatorEmail(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-black px-3 py-2 text-sm"
            />
            {touched && !emailValid && (
              <p className="mt-1 text-xs text-red-400">Enter a valid email address.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-mono mb-2">Steps to Include</label>
            <div className="space-y-2">
              {STEP_OPTIONS.map(({ key, label, description }) => {
                const active = enabledSteps.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleStep(key)}
                    className={`w-full rounded border px-4 py-3 text-left text-sm transition-colors ${
                      active
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                    }`}
                  >
                    <span className="font-mono font-semibold">{label}</span>
                    <span className="ml-2 text-xs opacity-60">{description}</span>
                  </button>
                );
              })}
            </div>
            {touched && !stepsValid && (
              <p className="mt-1 text-xs text-red-400">Select at least one step.</p>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-400">[ERROR]: {error}</p>
          )}

          <button
            disabled={!canSubmit}
            onClick={handleCreate}
            className="w-full rounded border border-emerald-500 px-4 py-2 text-sm hover:bg-emerald-500/10 disabled:opacity-40"
          >
            {submitting ? "Creating..." : "Generate Survey Link →"}
          </button>
        </div>
      </div>
    </div>
  );
}
