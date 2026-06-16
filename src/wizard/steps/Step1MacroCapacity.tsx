"use client";

import { useWizard } from "../WizardContext";

export function Step1MacroCapacity() {
  const { state, dispatch } = useWizard();

  return (
    <div className="space-y-8">
      <h2 className="text-lg font-bold">Step 1: Macro Capacity</h2>
      <p className="text-sm text-zinc-400">
        Set your high-level targets. We&apos;ll use these to pre-fill the next step.
      </p>

      <div>
        <label className="flex justify-between text-sm">
          <span>Target working days / week</span>
          <span className="font-bold text-emerald-300">{state.targetDays}</span>
        </label>
        <input
          type="range"
          min={1}
          max={7}
          value={state.targetDays}
          onChange={(e) =>
            dispatch({
              type: "SET_MACRO",
              targetDays: Number(e.target.value),
              targetHoursPerDay: state.targetHoursPerDay,
            })
          }
          className="w-full accent-emerald-500"
        />
      </div>

      <div>
        <label className="flex justify-between text-sm">
          <span>Target hours / day</span>
          <span className="font-bold text-emerald-300">{state.targetHoursPerDay}</span>
        </label>
        <input
          type="range"
          min={1}
          max={12}
          value={state.targetHoursPerDay}
          onChange={(e) =>
            dispatch({
              type: "SET_MACRO",
              targetDays: state.targetDays,
              targetHoursPerDay: Number(e.target.value),
            })
          }
          className="w-full accent-emerald-500"
        />
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => dispatch({ type: "NEXT_STEP" })}
          className="rounded border border-emerald-500 px-4 py-2 text-sm hover:bg-emerald-500/10"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
