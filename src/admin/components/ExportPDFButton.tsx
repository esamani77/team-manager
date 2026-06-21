"use client";

export function ExportPDFButton() {
  return (
    <button
      onClick={() => window.print()}
      className="no-print rounded border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-sm font-medium text-zinc-200 hover:bg-zinc-700 hover:text-white active:scale-95 transition-all"
    >
      Export PDF
    </button>
  );
}
