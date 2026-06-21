import { DAYS_OF_WEEK } from "@/wizard/types";
import { AvailabilityRow, MeetingPreferenceRow, TeamMember } from "../types";
import { getMemberColor } from "../colors";
import { ClearUserButton } from "./ClearUserButton";

export function MemberRoster({
  members,
  availabilitiesByMember,
  preferenceByMember,
}: {
  members: TeamMember[];
  availabilitiesByMember: Map<string, AvailabilityRow[]>;
  preferenceByMember: Map<string, MeetingPreferenceRow>;
}) {
  if (members.length === 0) {
    return <p className="text-sm text-zinc-500">No submissions yet.</p>;
  }

  return (
    <div className="space-y-3">
      {members.map((member, index) => {
        const color = getMemberColor(index);
        const availability = availabilitiesByMember.get(member.id) ?? [];
        const preference = preferenceByMember.get(member.id);
        const activeDays = DAYS_OF_WEEK.filter((day) =>
          availability.some((a) => a.day_of_week === day)
        );

        return (
          <div
            key={member.id}
            className="rounded border bg-zinc-900 p-4"
            style={{ borderColor: color.border, borderLeftWidth: 4 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  style={{ backgroundColor: color.tag, color: color.text }}
                >
                  {member.name.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold" style={{ color: color.text }}>
                    {member.name}
                  </p>
                  <p className="text-sm text-zinc-400">{member.email}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <p className="whitespace-nowrap text-xs text-zinc-500">
                  Joined {new Date(member.created_at).toLocaleDateString()}
                </p>
                <ClearUserButton memberId={member.id} name={member.name} />
              </div>
            </div>

            <div className="mt-3 space-y-1 text-sm">
              {activeDays.length === 0 ? (
                <p className="text-xs text-zinc-600">No availability slots.</p>
              ) : (
                activeDays.map((day) => (
                  <div key={day} className="flex gap-2">
                    <span className="w-24 shrink-0 font-medium" style={{ color: color.text }}>
                      {day}
                    </span>
                    <span className="text-zinc-300">
                      {availability
                        .filter((a) => a.day_of_week === day)
                        .map((a) => `${a.start_time}–${a.end_time}`)
                        .join(", ")}
                    </span>
                  </div>
                ))
              )}
            </div>

            {preference && (
              <p className="mt-3 text-sm" style={{ color: color.text }}>
                Preferred sync: {preference.preferred_day} @ {preference.start_time}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
