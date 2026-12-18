"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const BARS = 18;

export function VoiceWaveform({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  const [heights, setHeights] = useState<number[]>(() => Array.from({ length: BARS }, () => 22));

  useEffect(() => {
    if (!active) {
      setHeights(Array.from({ length: BARS }, () => 18));
      return;
    }
    const iv = setInterval(() => {
      setHeights(
        Array.from({ length: BARS }, (_, i) => {
          const centerWeight = 1 - Math.abs(i - BARS / 2) / (BARS / 2);
          return Math.round(20 + Math.random() * 75 * (0.4 + centerWeight * 0.6));
        })
      );
    }, 95);
    return () => clearInterval(iv);
  }, [active]);

  return (
    <div
      className={cn("flex h-5 items-center gap-[2px]", className)}
      aria-label={active ? "audio waveform active" : "audio waveform idle"}
    >
      {heights.map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-[2px] rounded-full transition-[height,background-color] duration-100",
            active ? "bg-cleared" : "bg-ink/25"
          )}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}
