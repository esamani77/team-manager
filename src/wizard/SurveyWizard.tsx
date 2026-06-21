"use client";

import { useWizard, WizardProvider } from "./WizardContext";
import { ProgressIndicator } from "./components/ProgressIndicator";
import { RetroTerminalShell } from "./components/RetroTerminalShell";
import { Step1MacroCapacity } from "./steps/Step1MacroCapacity";
import { Step2MicroAvailability } from "./steps/Step2MicroAvailability";
import { Step3MeetingTarget } from "./steps/Step3MeetingTarget";
import { Step4RetroSummary } from "./steps/Step4RetroSummary";
import { Step5IdentityLockIn } from "./steps/Step5IdentityLockIn";
import { StepKey, WizardState } from "./types";

function WizardSteps() {
  const { state } = useWizard();
  const showRetroShell = state.step >= 4;

  const contentStepLabels: Record<StepKey, string> = {
    workCapacity: "Macro",
    weeklyAvailability: "Micro",
    meetingPreference: "Meeting",
  };
  const progressSteps = [
    ...state.enabledSteps.map((k) => contentStepLabels[k]),
    "Summary",
    "Identity",
  ];

  const stepContent = (() => {
    switch (state.step) {
      case 1:
        return <Step1MacroCapacity />;
      case 2:
        return <Step2MicroAvailability />;
      case 3:
        return <Step3MeetingTarget />;
      case 4:
        return <Step4RetroSummary />;
      case 5:
        return <Step5IdentityLockIn />;
      default:
        return null;
    }
  })();

  return (
    <div className="flex min-h-screen flex-col items-center gap-6 bg-zinc-950 py-10">
      {!showRetroShell && (
        <ProgressIndicator step={state.step} stepLabels={progressSteps} enabledSteps={state.enabledSteps} />
      )}
      {showRetroShell ? (
        <RetroTerminalShell>{stepContent}</RetroTerminalShell>
      ) : (
        <div className="w-full max-w-2xl rounded-md border border-zinc-800 bg-zinc-900 p-6 text-zinc-100">
          {stepContent}
        </div>
      )}
    </div>
  );
}

export function SurveyWizard({ initialOverrides }: { initialOverrides?: Partial<WizardState> } = {}) {
  return (
    <WizardProvider initialOverrides={initialOverrides}>
      <WizardSteps />
    </WizardProvider>
  );
}
