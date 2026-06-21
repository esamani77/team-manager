"use client";

import { useState } from "react";
import { useWizard } from "../WizardContext";
import { isValidEmail, isValidName } from "@/lib/validation";
import { supabase } from "@/lib/supabaseClient";
import { Typewriter } from "../components/Typewriter";

export function Step5IdentityLockIn() {
  const { state, dispatch } = useWizard();
  const [name, setName] = useState(state.name);
  const [email, setEmail] = useState(state.email);
  const [touched, setTouched] = useState(false);

  const nameValid = isValidName(name);
  const emailValid = isValidEmail(email);
  const canSubmit = nameValid && emailValid && !state.submitting;

  async function handleSubmit() {
    setTouched(true);
    if (!nameValid || !emailValid) return;

    dispatch({ type: "SET_IDENTITY", name, email });
    dispatch({ type: "SUBMIT_START" });

    const availabilities = state.enabledSteps.includes("weeklyAvailability")
      ? state.activeDays.flatMap((day) =>
          (state.availability[day] ?? []).map((block) => ({
            day_of_week: day,
            start_time: block.start,
            end_time: block.end,
          }))
        )
      : [];

    const { error } = await supabase.rpc("submit_availability", {
      p_name: name,
      p_email: email,
      p_survey_id: state.surveyId,
      p_availabilities: availabilities,
      p_preferred_day: state.enabledSteps.includes("meetingPreference") ? state.meetingDay : null,
      p_preferred_start: state.enabledSteps.includes("meetingPreference") ? state.meetingTime : null,
    });

    if (error) {
      dispatch({ type: "SUBMIT_ERROR", error: error.message });
    } else {
      dispatch({ type: "SUBMIT_SUCCESS" });
    }
  }

  if (state.submitted) {
    return (
      <div className="space-y-4">
        <Typewriter lines={["[SUCCESS]: Mission Complete. Data Logged to Mainframe."]} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold">Step 5: Identity & Lock-In</h2>
      <p className="text-sm text-zinc-400">
        Bind this configuration to your identity to submit it to the mainframe.
      </p>

      <div className="space-y-3">
        <div>
          <label className="block text-sm">Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-black px-2 py-1"
          />
          {touched && !nameValid && (
            <p className="text-xs text-red-400">Name is required.</p>
          )}
        </div>
        <div>
          <label className="block text-sm">Email Address</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-black px-2 py-1"
          />
          {touched && !emailValid && (
            <p className="text-xs text-red-400">Enter a valid email address.</p>
          )}
        </div>
      </div>

      {state.submitError && (
        <p className="text-sm text-red-400">[ERROR]: {state.submitError}</p>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => dispatch({ type: "PREV_STEP" })}
          className="rounded border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
        >
          ← Back
        </button>
        <button
          disabled={!canSubmit}
          onClick={handleSubmit}
          className="rounded border border-emerald-500 px-4 py-2 text-sm hover:bg-emerald-500/10 disabled:opacity-40"
        >
          {state.submitting ? "Submitting..." : "Submit"}
        </button>
      </div>
    </div>
  );
}
