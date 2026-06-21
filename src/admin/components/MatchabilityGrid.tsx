import { DAYS_OF_WEEK } from "@/wizard/types";
import { TeamMember } from "../types";
import { Matchability } from "../matchability";
import { getMemberColor } from "../colors";

export function MatchabilityGrid({
  matchability,
  totalMembers,
  members,
}: {
  matchability: Matchability;
  totalMembers: number;
  members: TeamMember[];
}) {
  if (matchability.times.length === 0 || totalMembers === 0) {
    return <p className="text-sm text-zinc-500">No availability data yet.</p>;
  }

  const memberColorMap = new Map(
    members.map((m, i) => [m.id, { color: getMemberColor(i), name: m.name }])
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            <th className="p-1 text-left font-medium text-zinc-500">Time</th>
            {DAYS_OF_WEEK.map((day) => (
              <th key={day} className="p-1 font-medium text-zinc-400">
                {day.slice(0, 3)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matchability.times.map((time) => (
            <tr key={time}>
              <td className="pr-2 text-right text-zinc-500">{time}</td>
              {DAYS_OF_WEEK.map((day) => {
                const cell = matchability.cells.get(`${day}|${time}`);
                const availableIds = cell?.availableMemberIds ?? [];
                const preferredIds = new Set(cell?.preferredMemberIds ?? []);
                const count = availableIds.length;
                const isFullMatch = count === totalMembers;

                const tooltip = availableIds
                  .map((id) => {
                    const m = memberColorMap.get(id);
                    return m ? (preferredIds.has(id) ? `★ ${m.name}` : m.name) : id;
                  })
                  .join(", ");

                return (
                  <td
                    key={day}
                    title={count > 0 ? tooltip : undefined}
                    className={`border border-zinc-900 p-1 align-top ${
                      isFullMatch ? "ring-2 ring-inset ring-white/20" : ""
                    }`}
                    style={{ minWidth: 40, minHeight: 28 }}
                  >
                    {count > 0 && (
                      <div className="flex flex-wrap gap-0.5">
                        {availableIds.map((id) => {
                          const m = memberColorMap.get(id);
                          const c = m?.color;
                          const isPreferred = preferredIds.has(id);
                          return (
                            <span
                              key={id}
                              title={m ? (isPreferred ? `★ ${m.name}` : m.name) : id}
                              style={{
                                display: "inline-block",
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                backgroundColor: c?.dot ?? "#71717a",
                                boxShadow: isPreferred
                                  ? `0 0 0 2px ${c?.dot ?? "#71717a"}`
                                  : undefined,
                                outline: isPreferred ? "2px solid transparent" : undefined,
                                opacity: isPreferred ? 1 : 0.7,
                              }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
        <span>Member dots:</span>
        {members.map((m, i) => {
          const c = getMemberColor(i);
          return (
            <span key={m.id} className="flex items-center gap-1">
              <span
                style={{
                  display: "inline-block",
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: c.dot,
                }}
              />
              <span style={{ color: c.text }}>{m.name}</span>
            </span>
          );
        })}
        <span className="ml-2 text-zinc-600">· Ringed dot = preferred slot</span>
      </div>
    </div>
  );
}
