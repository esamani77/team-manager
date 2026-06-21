export interface MemberColor {
  border: string;
  text: string;
  dot: string;
  tag: string;
}

const PALETTE: MemberColor[] = [
  { border: "#fb7185", text: "#fb7185", dot: "#fb7185", tag: "rgba(251,113,133,0.12)" },
  { border: "#fbbf24", text: "#fbbf24", dot: "#fbbf24", tag: "rgba(251,191,36,0.12)" },
  { border: "#38bdf8", text: "#38bdf8", dot: "#38bdf8", tag: "rgba(56,189,248,0.12)" },
  { border: "#a78bfa", text: "#a78bfa", dot: "#a78bfa", tag: "rgba(167,139,250,0.12)" },
  { border: "#34d399", text: "#34d399", dot: "#34d399", tag: "rgba(52,211,153,0.12)" },
  { border: "#fb923c", text: "#fb923c", dot: "#fb923c", tag: "rgba(251,146,60,0.12)" },
  { border: "#f472b6", text: "#f472b6", dot: "#f472b6", tag: "rgba(244,114,182,0.12)" },
  { border: "#2dd4bf", text: "#2dd4bf", dot: "#2dd4bf", tag: "rgba(45,212,191,0.12)" },
  { border: "#818cf8", text: "#818cf8", dot: "#818cf8", tag: "rgba(129,140,248,0.12)" },
  { border: "#a3e635", text: "#a3e635", dot: "#a3e635", tag: "rgba(163,230,53,0.12)" },
];

export function getMemberColor(index: number): MemberColor {
  return PALETTE[index % PALETTE.length];
}
