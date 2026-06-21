import { MatchSlot, RankedPreference } from "../matchability";

export function TopMatches({
  ranked,
  fullMatches,
}: {
  ranked: RankedPreference[];
  fullMatches: MatchSlot[];
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h3 className="mb-2 font-semibold text-zinc-200">Most-picked sync slot</h3>
        {ranked.length === 0 ? (
          <p className="text-sm text-zinc-500">No sync preferences submitted yet.</p>
        ) : (
          <ol className="space-y-1 text-sm">
            {ranked.slice(0, 5).map((r, idx) => (
              <li
                key={`${r.day}-${r.time}`}
                className="flex justify-between rounded bg-zinc-900 px-3 py-1"
              >
                <span>
                  {idx + 1}. {r.day} @ {r.time}
                </span>
                <span className="text-emerald-400">
                  {r.count} vote{r.count !== 1 ? "s" : ""}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div>
        <h3 className="mb-2 font-semibold text-zinc-200">Slots where everyone is free</h3>
        {fullMatches.length === 0 ? (
          <p className="text-sm text-zinc-500">No time slot currently overlaps for the whole team.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {fullMatches.map((s) => (
              <li
                key={`${s.day}-${s.time}`}
                className="rounded bg-emerald-500/10 px-3 py-1 text-emerald-300"
              >
                {s.day} @ {s.time}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
