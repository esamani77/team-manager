import { ReactNode } from "react";

export function RetroTerminalShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full max-w-2xl overflow-hidden rounded-md border-2 border-emerald-500 bg-black p-6 font-mono text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.5)]">
      <div className="crt-scanlines pointer-events-none absolute inset-0" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
