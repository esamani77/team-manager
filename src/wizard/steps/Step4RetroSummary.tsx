"use client";

import { useState } from "react";
import { useWizard } from "../WizardContext";
import { Typewriter } from "../components/Typewriter";

export function Step4RetroSummary() {
  const { state, dispatch } = useWizard();
  const [done, setDone] = useState(false);

  const totalHours = state.activeDays.reduce((sum, day) => {
    const blocks = state.availability[day] ?? [];
    return (
      sum +
      blocks.reduce((blockSum, b) => {
        const [sh, sm] = b.start.split(":").map(Number);
        const [eh, em] = b.end.split(":").map(Number);
        return blockSum + (eh * 60 + em - (sh * 60 + sm)) / 60;
      }, 0)
    );
  }, 0);

  const lines = [
    "> COMPILING CONFIGURATION...",
    ...(state.enabledSteps.includes("workCapacity")
      ? [`> SETUP MODE.......... ${state.targetDays} days x ${state.targetHoursPerDay}h target`]
      : []),
    ...(state.enabledSteps.includes("weeklyAvailability")
      ? [
          `> ACTIVE DAYS......... ${state.activeDays.length} (${state.activeDays.join(", ")})`,
          `> TOTAL WEEKLY HOURS... ${totalHours}`,
        ]
      : []),
    ...(state.enabledSteps.includes("meetingPreference")
      ? [`> SYNC PREFERENCE..... ${state.meetingDay} @ ${state.meetingTime}`]
      : []),
    "> CONFIGURATION LOCKED.",
  ];

  return (
    <div className="space-y-6">
      <Typewriter lines={lines} onDone={() => setDone(true)} />

      {done && (
        <div className="flex justify-between pt-4">
          <button
            onClick={() => dispatch({ type: "PREV_STEP" })}
            className="rounded border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
          >
            ← Back
          </button>
          <button
            onClick={() => dispatch({ type: "NEXT_STEP" })}
            className="rounded border border-emerald-500 px-4 py-2 text-sm hover:bg-emerald-500/10"
          >
            Continue →
          </button>
        </div>
      )}
    </div>
  );
}
