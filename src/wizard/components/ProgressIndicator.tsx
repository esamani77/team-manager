import { StepKey } from "../types";

const stepKeyToNumber: Record<StepKey, number> = {
  workCapacity: 1,
  weeklyAvailability: 2,
  meetingPreference: 3,
};

export function ProgressIndicator({
  step,
  stepLabels,
  enabledSteps,
}: {
  step: number;
  stepLabels: string[];
  enabledSteps: StepKey[];
}) {
  // Build a sequence of step numbers matching the labels (content steps + 4 + 5)
  const sequence = [
    ...enabledSteps.map((k) => stepKeyToNumber[k]).sort((a, b) => a - b),
    4,
    5,
  ];

  return (
    <div className="flex w-full max-w-2xl items-center justify-between gap-2 px-4 pt-6 text-xs font-mono text-zinc-400">
      {stepLabels.map((label, idx) => {
        const stepNumber = sequence[idx];
        const isActive = stepNumber === step;
        const isDone = sequence.indexOf(step) > idx;
        return (
          <div key={label} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`h-2 w-full rounded-full ${
                isDone || isActive ? "bg-emerald-500" : "bg-zinc-700"
              }`}
            />
            <span className={isActive ? "text-emerald-400" : ""}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
