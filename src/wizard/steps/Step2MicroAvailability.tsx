"use client";

import { useState } from "react";
import { useWizard } from "../WizardContext";
import { DAYS_OF_WEEK, DayOfWeek, TimeBlock } from "../types";

function addBlock(blocks: TimeBlock[]): TimeBlock[] {
  return [...blocks, { start: "09:00", end: "10:00" }];
}

export function Step2MicroAvailability() {
  const { state, dispatch } = useWizard();
  const [copySource, setCopySource] = useState<DayOfWeek | "">("");

  const canContinue = state.activeDays.length > 0;

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold">Step 2: Micro Availability</h2>
      <p className="text-sm text-zinc-400">
        Toggle your active workdays and refine the exact time windows for each.
      </p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {DAYS_OF_WEEK.map((day) => {
          const isActive = state.activeDays.includes(day);
          return (
            <button
              key={day}
              onClick={() => dispatch({ type: "TOGGLE_DAY", day })}
              className={`rounded border px-3 py-2 text-sm ${
                isActive
                  ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-700 text-zinc-500"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {state.activeDays.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Copy blocks from</span>
          <select
            value={copySource}
            onChange={(e) => setCopySource(e.target.value as DayOfWeek)}
            className="rounded border border-zinc-700 bg-black px-2 py-1"
          >
            <option value="">select day...</option>
            {state.activeDays.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <span>to all selected days</span>
          <button
            disabled={!copySource}
            onClick={() => {
              if (copySource) dispatch({ type: "COPY_TO_ALL", sourceDay: copySource });
            }}
            className="rounded border border-emerald-500 px-3 py-1 disabled:opacity-40"
          >
            Copy
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {state.activeDays.map((day) => {
          const blocks = state.availability[day] ?? [];
          return (
            <div key={day} className="rounded border border-zinc-700 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold">{day}</span>
                <button
                  onClick={() => dispatch({ type: "SET_DAY_BLOCKS", day, blocks: addBlock(blocks) })}
                  className="rounded border border-zinc-700 px-2 py-1 text-xs hover:border-emerald-400"
                >
                  + Add block
                </button>
              </div>
              <div className="space-y-2">
                {blocks.map((block, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <input
                      type="time"
                      value={block.start}
                      onChange={(e) => {
                        const next = blocks.map((b, i) =>
                          i === idx ? { ...b, start: e.target.value } : b
                        );
                        dispatch({ type: "SET_DAY_BLOCKS", day, blocks: next });
                      }}
                      className="rounded border border-zinc-700 bg-black px-2 py-1"
                    />
                    <span>to</span>
                    <input
                      type="time"
                      value={block.end}
                      onChange={(e) => {
                        const next = blocks.map((b, i) =>
                          i === idx ? { ...b, end: e.target.value } : b
                        );
                        dispatch({ type: "SET_DAY_BLOCKS", day, blocks: next });
                      }}
                      className="rounded border border-zinc-700 bg-black px-2 py-1"
                    />
                    {blocks.length > 1 && (
                      <button
                        onClick={() =>
                          dispatch({
                            type: "SET_DAY_BLOCKS",
                            day,
                            blocks: blocks.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-red-400 hover:text-red-300"
                      >
                        remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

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
