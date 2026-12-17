"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Stamp } from "./bits";

type Beat =
  | { t: "caller"; lang: string; text: string; hold?: number }
  | { t: "tool"; tag: string; text: string }
  | { t: "say"; text: string }
  | { t: "refuse"; code: string; note: string }
  | { t: "tier"; tier: string; note: string }
  | { t: "otp"; code: string; note: string }
  | { t: "gate"; checks: string[]; hold?: number }
  | { t: "cbs"; action: string; detail: string }
  | { t: "ledger"; callId: string; status: string; lang: string };

const GATE_CHECKS = [
  "caller phone matched · +91 98XXXXXX14",
  "tier 1 OTP verified · 482910 (60s TTL)",
  "tier 2 debit last-4 matched · •••• 7742",
  "PII masked before ledger append",
  "action allowed: block_debit_card",
  "SMS confirmation queued to caller",
];

const SCRIPT: (Beat & { hold?: number })[] = [
  { t: "caller", lang: "HI-EN", text: "Mera debit card kho gaya hai, turant block kar do!", hold: 800 },
  { t: "tool", tag: "NLU", text: "intent=card.block · lang=hinglish · urgency=0.92" },
  { t: "refuse", code: "TIER_0_UNVERIFIED", note: "Card block requires Tier 2 (OTP + Debit Last-4)" },
  { t: "say", text: "Bilkul, main aapka card turant block karta hoon. Pehle phone par aaya 6-digit OTP batayein." },
  { t: "otp", code: "482910", note: "SIMULATED SMS delivered to +91 98XXXXXX14" },
  { t: "caller", lang: "HI-EN", text: "OTP hai 482910, aur card ke last 4 digits 7742 hain.", hold: 700 },
  { t: "tier", tier: "TIER 2", note: "verified — full CBS write & card controls unlocked" },
  { t: "gate", checks: GATE_CHECKS, hold: 260 },
  { t: "cbs", action: "CARD BLOCKED", detail: "AU Visa Platinum •••• 7742 · ref #BLK-9042" },
  { t: "ledger", callId: "call_8b4e19", status: "contained", lang: "HI-EN" },
];

const BEAT_MS = 650;
const TYPE_MS = 28;
const GATE_STEP_MS = 240;
const LOOP_HOLD_MS = 3200;
const WINDOW_BEATS = 7;

interface Played {
  id: number;
  beat: Beat & { hold?: number };
  typed: string;
  gateN: number;
}

export function DemoPlayer() {
  const reduce = useReducedMotion();
  const [played, setPlayed] = useState<Played[]>([]);
  const [paused, setPaused] = useState(false);
  const [fading, setFading] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    if (reduce) {
      setPlayed(
        SCRIPT.slice(-WINDOW_BEATS).map((beat, i) => ({
          id: i,
          beat,
          typed: beat.t === "caller" ? beat.text : "",
          gateN: beat.t === "gate" ? beat.checks.length : 0,
        }))
      );
      return;
    }

    let cancelled = false;
    let idSeq = 1;

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const start = performance.now();
        const tick = () => {
          if (cancelled) return;
          if (pausedRef.current) {
            setTimeout(tick, 120);
            return;
          }
          if (performance.now() - start >= ms) resolve();
          else setTimeout(tick, 60);
        };
        setTimeout(tick, Math.min(ms, 60));
      });

    const run = async () => {
      while (!cancelled) {
        setFading(false);
        setPlayed([]);
        for (const beat of SCRIPT) {
          if (cancelled) return;
          const id = idSeq++;
          setPlayed((prev) => [...prev.slice(-(WINDOW_BEATS - 1)), { id, beat, typed: "", gateN: 0 }]);

          if (beat.t === "caller") {
            for (let i = 1; i <= beat.text.length; i++) {
              if (cancelled) return;
              const slice = beat.text.slice(0, i);
              setPlayed((prev) => prev.map((p) => (p.id === id ? { ...p, typed: slice } : p)));
              await sleep(TYPE_MS);
            }
          } else if (beat.t === "gate") {
            for (let i = 1; i <= beat.checks.length; i++) {
              if (cancelled) return;
              setPlayed((prev) => prev.map((p) => (p.id === id ? { ...p, gateN: i } : p)));
              await sleep(GATE_STEP_MS);
            }
          }

          await sleep(beat.hold ?? BEAT_MS);
        }
        await sleep(LOOP_HOLD_MS);
        if (cancelled) return;
        setFading(true);
        await sleep(450);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [reduce]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="doc relative overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-cleared" />
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-inksoft">
            inbound voice trace · hinglish · card block
          </span>
        </div>
        <span className="font-mono text-[10.5px] text-inksoft">
          {paused ? "paused" : "live loop"}
        </span>
      </div>

      <div
        className={cn(
          "demo-window flex h-[340px] flex-col justify-end gap-2.5 px-4 py-5 transition-opacity duration-300 sm:px-6",
          fading ? "opacity-0" : "opacity-100"
        )}
      >
        {played.map(({ id, beat, typed, gateN }) => {
          if (beat.t === "caller") {
            return (
              <div key={id} className="beat-in flex justify-end">
                <div className="max-w-[82%] rounded-[4px] border border-line bg-paper2 px-3.5 py-2 text-[13px] text-ink">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-inksoft">
                      CALLER · {beat.lang}
                    </span>
                  </div>
                  <p>{typed}</p>
                </div>
              </div>
            );
          }

          if (beat.t === "tool") {
            return (
              <div key={id} className="beat-in flex items-center gap-2 font-mono text-[11px] text-inksoft">
                <span className="stamp border-line2 text-inksoft">{beat.tag}</span>
                <span className="truncate">{beat.text}</span>
              </div>
            );
          }

          if (beat.t === "refuse") {
            return (
              <div key={id} className="beat-in flex flex-wrap items-center gap-2 rounded-[4px] border border-refused/35 bg-refused-ink px-3 py-2 text-[12px]">
                <Stamp kind="refused" animate={false}>{beat.code}</Stamp>
                <span className="text-inksoft">{beat.note}</span>
              </div>
            );
          }

          if (beat.t === "say") {
            return (
              <div key={id} className="beat-in max-w-[85%] rounded-[4px] border border-line bg-card px-3.5 py-2 text-[13px] text-ink">
                <span className="mr-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-inksoft">AURA</span>
                <span>{beat.text}</span>
              </div>
            );
          }

          if (beat.t === "otp") {
            return (
              <div key={id} className="beat-in flex items-center gap-2.5 rounded-[4px] border border-line bg-paper2 px-3 py-1.5 font-mono text-[11.5px]">
                <span className="stamp border-ink/25 text-ink">SMS {beat.code}</span>
                <span className="text-inksoft">{beat.note}</span>
              </div>
            );
          }

          if (beat.t === "tier") {
            return (
              <div key={id} className="beat-in flex items-center gap-2.5 font-mono text-[11.5px]">
                <Stamp kind="cleared" animate={false}>{beat.tier}</Stamp>
                <span className="text-inksoft">{beat.note}</span>
              </div>
            );
          }

          if (beat.t === "gate") {
            return (
              <div key={id} className="beat-in rounded-[4px] border border-line bg-paper2/60 px-3.5 py-2.5">
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-inksoft">
                  policy gate · 6 checks
                </div>
                <div className="grid gap-1 sm:grid-cols-2">
                  {beat.checks.slice(0, gateN).map((c) => (
                    <div key={c} className="demo-gate-row flex items-center gap-1.5 font-mono text-[11px] text-ink">
                      <span className="text-cleared">✓</span>
                      <span className="truncate">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          if (beat.t === "cbs") {
            return (
              <div key={id} className="beat-in flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-cleared/40 bg-cleared-ink px-3.5 py-2 font-mono text-[11.5px]">
                <div className="flex items-center gap-2">
                  <Stamp kind="cleared" animate={false}>{beat.action}</Stamp>
                  <span className="text-ink">{beat.detail}</span>
                </div>
                <span className="text-inksoft">SIMULATED_CBS</span>
              </div>
            );
          }

          return (
            <div key={id} className="beat-in flex items-center justify-between border-t border-line pt-2 font-mono text-[11px] text-inksoft">
              <span>ledger · {beat.callId} · {beat.lang}</span>
              <span className="text-cleared">{beat.status}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
