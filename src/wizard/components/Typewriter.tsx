"use client";

import { useEffect, useState } from "react";

export function Typewriter({
  lines,
  onDone,
  charDelayMs = 18,
  lineDelayMs = 250,
}: {
  lines: string[];
  onDone?: () => void;
  charDelayMs?: number;
  lineDelayMs?: number;
}) {
  const [renderedLines, setRenderedLines] = useState<string[]>([]);
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (lineIndex >= lines.length) {
      onDone?.();
      return;
    }
    const currentLine = lines[lineIndex];
    if (charIndex <= currentLine.length) {
      const timer = setTimeout(() => {
        setRenderedLines((prev) => {
          const next = [...prev];
          next[lineIndex] = currentLine.slice(0, charIndex);
          return next;
        });
        setCharIndex((c) => c + 1);
      }, charDelayMs);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setLineIndex((l) => l + 1);
      setCharIndex(0);
    }, lineDelayMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineIndex, charIndex]);

  return (
    <div className="space-y-1">
      {renderedLines.map((line, idx) => (
        <p key={idx} className="whitespace-pre">
          {line}
          {idx === lineIndex && <span className="animate-pulse">_</span>}
        </p>
      ))}
    </div>
  );
}
