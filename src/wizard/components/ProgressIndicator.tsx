const STEP_LABELS = ["Macro", "Micro", "Meeting", "Summary", "Identity"];

export function ProgressIndicator({ step }: { step: number }) {
  return (
    <div className="flex w-full max-w-2xl items-center justify-between gap-2 px-4 pt-6 text-xs font-mono text-zinc-400">
      {STEP_LABELS.map((label, idx) => {
        const stepNumber = idx + 1;
        const isActive = stepNumber === step;
        const isDone = stepNumber < step;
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
