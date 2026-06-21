"use client";

import { useState } from "react";
import { clearUserResults } from "../actions";

export function ClearUserButton({ memberId, name }: { memberId: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  if (confirming) {
    return (
      <div className="no-print flex items-center gap-2">
        <span className="text-xs text-zinc-400">Remove {name}?</span>
        <button
          onClick={async () => {
            setLoading(true);
            await clearUserResults(memberId);
          }}
          disabled={loading}
          className="rounded px-2 py-0.5 text-xs font-medium text-red-400 ring-1 ring-red-400/50 hover:bg-red-400/10 disabled:opacity-50"
        >
          {loading ? "Removing…" : "Confirm"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="rounded px-2 py-0.5 text-xs text-zinc-500 ring-1 ring-zinc-700 hover:bg-zinc-800"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="no-print rounded px-2 py-0.5 text-xs text-zinc-500 ring-1 ring-zinc-700 hover:bg-zinc-800 hover:text-red-400 hover:ring-red-400/40"
    >
      Clear
    </button>
  );
}
