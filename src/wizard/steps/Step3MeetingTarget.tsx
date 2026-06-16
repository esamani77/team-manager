"use client";

import { useWizard } from "../WizardContext";
import { DAYS_OF_WEEK } from "../types";

function buildHalfHourSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 0; hour < 24; hour++) {
    slots.push(`${String(hour).padStart(2, "0")}:00`);
    slots.push(`${String(hour).padStart(2, "0")}:30`);
  }
  return slots;
}

const SLOTS = buildHalfHourSlots();

export function Step3MeetingTarget() {
  const { state, dispatch } = useWizard();
  const canContinue = !!state.meetingDay && !!state.meetingTime;

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold">Step 3: Meeting Target</h2>
      <p className="text-sm text-zinc-400">
        Choose exactly one preferred team sync slot per week.
      </p>

      <div>
        <p className="mb-2 text-sm">Phase 1: Pick a day</p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {DAYS_OF_WEEK.map((day) => (
            <button
              key={day}
              onClick={() => dispatch({ type: "SET_MEETING_DAY", day })}
              className={`rounded border px-3 py-2 text-sm ${
                state.meetingDay === day
                  ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-700 text-zinc-500"
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      {state.meetingDay && (
        <div>
          <p className="mb-2 text-sm">Phase 2: Pick a time on {state.meetingDay}</p>
          <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto md:grid-cols-6">
            {SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => dispatch({ type: "SET_MEETING_TIME", time: slot })}
                className={`rounded border px-2 py-1 text-xs ${
                  state.meetingTime === slot
                    ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                    : "border-zinc-700 text-zinc-500"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => dispatch({ type: "PREV_STEP" })}
          className="rounded border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
        >
          ← Back
        </button>
        <button
          disabled={!canContinue}
          onClick={() => dispatch({ type: "NEXT_STEP" })}
          className="rounded border border-emerald-500 px-4 py-2 text-sm hover:bg-emerald-500/10 disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
