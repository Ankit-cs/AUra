"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DeskHead } from "./bits";
import type { View } from "./shell";

const POS_KEY = "aura-agent-pos-v1";
const CALL_KEY = "aura-agent-call-v1";

interface Line {
  id: number;
  who: "user" | "agent" | "note";
  text: string;
}

const TYPED = new Set<string>();
function TypeLine({ text, className }: { text: string; className?: string }) {
  const instant =
    (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
    TYPED.has(text);
  const [n, setN] = useState(instant ? text.length : 0);
  useEffect(() => {
    if (instant) return;
    const iv = setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          clearInterval(iv);
          TYPED.add(text);
          return v;
        }
        return Math.min(v + 2, text.length);
      });
    }, 22);
    return () => clearInterval(iv);
  }, [text, instant]);
  return <span className={className}>{text.slice(0, n)}</span>;
}

const QUICK_ASKS = [
  { label: "FD rates", prompt: "What are AU Bank fixed deposit rates?" },
  { label: "Block card", prompt: "Mera debit card kho gaya hai, block kar do" },
  { label: "Balance", prompt: "Check my savings account balance" },
];

export function FloatingAgent({
  view,
  onEnter,
}: {
  view: View;
  onEnter: (v: View) => void;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [callId, setCallId] = useState<string | null>(null);
  const [callState, setCallState] = useState<string | null>(null);
  const [panelBelow, setPanelBelow] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [showBadge, setShowBadge] = useState(false);

  const headRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const busyRef = useRef(false);
  const drag = useRef({ active: false, moved: false, px: 0, py: 0, ox: 0, oy: 0 });
  const idleRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const armAutoClose = () => {
    if (idleRef.current) clearTimeout(idleRef.current);
    idleRef.current = setTimeout(() => setOpen(false), 45_000);
  };

  useEffect(() => {
    if (!open) {
      if (idleRef.current) clearTimeout(idleRef.current);
      return;
    }
    armAutoClose();
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(POS_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { x: number; y: number };
        if (typeof p.x === "number" && typeof p.y === "number") {
          setPos({
            x: Math.min(Math.max(8, p.x), window.innerWidth - 64),
            y: Math.min(Math.max(8, p.y), window.innerHeight - 120),
          });
          return;
        }
      }
    } catch {
      /* ignore */
    }
    setPos({ x: window.innerWidth - 88, y: Math.max(8, window.innerHeight * 0.15) });
  }, []);

  useEffect(() => {
    if (pos) {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify(pos));
      } catch {
        /* ignore */
      }
      setPanelBelow(pos.y < 400);
    }
  }, [pos]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CALL_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { callId: string; callState: string };
        setCallId(parsed.callId);
        setCallState(parsed.callState);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setShowBadge(true), 1000);
    const t2 = setTimeout(() => setShowBadge(false), 6600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [open, lines]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const resetChat = () => {
    if (clearing) return;
    setClearing(true);
    setTimeout(() => {
      setLines([]);
      setCallId(null);
      setCallState(null);
      try {
        localStorage.removeItem(CALL_KEY);
      } catch {
        /* ignore */
      }
      setClearing(false);
    }, 260);
  };

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!pos) return;
    drag.current = { active: true, moved: false, px: e.clientX, py: e.clientY, ox: pos.x, oy: pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag.current.active || !pos) return;
    const dx = e.clientX - drag.current.px;
    const dy = e.clientY - drag.current.py;
    if (!drag.current.moved && Math.abs(dx) + Math.abs(dy) > 4) drag.current.moved = true;
    if (drag.current.moved) {
      setPos({
        x: Math.min(Math.max(8, drag.current.ox + dx), window.innerWidth - 64),
        y: Math.min(Math.max(8, drag.current.oy + dy), window.innerHeight - 120),
      });
    }
  };
  const onUp = () => {
    if (drag.current.active && !drag.current.moved) setOpen((v) => !v);
    drag.current.active = false;
  };

  const localFallbackReply = (msg: string): Line[] => {
    const lower = msg.toLowerCase();
    if (lower.includes("block") || lower.includes("kho gaya") || lower.includes("card")) {
      return [
        { id: idRef.current++, who: "note", text: "policy gate · Tier 2 (OTP + Last-4) required" },
        { id: idRef.current++, who: "agent", text: "Main aapka debit card turant block kar sakta hoon. Full OTP + keypad verification ke liye Call Counter kholein." },
      ];
    }
    if (lower.includes("balance") || lower.includes("બેલેન્સ")) {
      return [
        { id: idRef.current++, who: "note", text: "policy gate · Tier 1 OTP required" },
        { id: idRef.current++, who: "agent", text: "To view your savings balance, verify with your 6-digit OTP in the Call Counter." },
      ];
    }
    if (lower.includes("fd") || lower.includes("interest") || lower.includes("rate")) {
      return [
        { id: idRef.current++, who: "note", text: "kb · Tier 0 public FAQ" },
        { id: idRef.current++, who: "agent", text: "AU Bank Fixed Deposits offer 7.25% – 8.00% p.a. (up to 8.50% for senior citizens) with instant digital booking." },
      ];
    }
    return [
      { id: idRef.current++, who: "agent", text: "Namaste! I'm AUra, AU Bank's multilingual assistant. Ask about FD rates, balances, or open the Call Counter for full voice & DTMF testing." },
    ];
  };

  const sendMessage = async (raw: string) => {
    const message = raw.trim();
    if (!message || busy || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setInput("");
    armAutoClose();

    const userLine: Line = { id: idRef.current++, who: "user", text: message };
    setLines((p) => [...p, userLine]);

    try {
      let activeId = callId;
      let activeState = callState;

      if (!activeId || !activeState) {
        const startRes = await fetch("/api/backend/api/calls", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ customer_index: 0 }),
        });
        if (!startRes.ok) throw new Error("start failed");
        const startData = await startRes.json();
        activeId = startData.call_id;
        activeState = startData.state;
        setCallId(activeId);
        setCallState(activeState);
        try {
          localStorage.setItem(CALL_KEY, JSON.stringify({ callId: activeId, callState: activeState }));
        } catch {
          /* ignore */
        }
      }

      const sayRes = await fetch(`/api/backend/api/calls/${activeId}/say`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-aura-state": activeState ?? "",
        },
        body: JSON.stringify({ text: message }),
      });
      if (!sayRes.ok) throw new Error("say failed");
      const data = await sayRes.json();
      if (data.state) {
        setCallState(data.state);
        try {
          localStorage.setItem(CALL_KEY, JSON.stringify({ callId: activeId, callState: data.state }));
        } catch {
          /* ignore */
        }
      }
      const batch: Line[] = [];
      if (data.move) {
        batch.push({
          id: idRef.current++,
          who: "note",
          text: `${String(data.move).toLowerCase()} · tier ${data.tier ?? 0}${data.lang ? ` · ${data.lang}` : ""}`,
        });
      }
      batch.push({
        id: idRef.current++,
        who: "agent",
        text: data.text ?? "Done.",
      });
      setLines((p) => [...p, ...batch]);
    } catch {
      const fallback = localFallbackReply(message);
      setLines((p) => [...p, ...fallback]);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  if (!pos) return null;

  return (
    <div ref={wrapRef} className="fixed z-50 select-none" style={{ left: pos.x, top: pos.y }}>
      {open && (
        <div
          className="animate-rise absolute right-0 flex max-h-[380px] w-[336px] flex-col overflow-hidden rounded-[6px] border border-line-strong bg-card shadow-2xl"
          style={panelBelow ? { top: "72px" } : { bottom: "84px" }}
          role="dialog"
          aria-label="AUra floating assistant"
        >
          <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-2.5">
            <DeskHead size={24} thinking={busy} className="text-ink" />
            <div className="flex-1">
              <div className="label-caps">AUra</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-inksoft">
                <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", busy ? "bg-held" : "bg-cleared")} />
                {busy ? "listening & gating…" : "on the desk · multilingual"}
              </div>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                onEnter("agent");
              }}
              className="rounded-[3px] border border-line2 px-2 py-0.5 font-mono text-[10px] text-inksoft transition-colors hover:border-ink/40 hover:text-ink"
              title="Open full Call Counter"
            >
              Counter →
            </button>
            <button
              onClick={resetChat}
              aria-label="fresh page — clear this conversation"
              title="Reset chat"
              className="px-0.5 text-[12px] leading-none text-inksoft transition-colors hover:text-ink"
            >
              ↻
            </button>
            <button
              onClick={() => setOpen(false)}
              aria-label="close AUra chat"
              className="text-[13px] leading-none text-inksoft transition-colors hover:text-ink"
            >
              ✕
            </button>
          </div>

          <div
            ref={bodyRef}
            role="log"
            aria-live="polite"
            className={cn(
              "chat-scroll flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3 transition-opacity duration-300",
              clearing && "opacity-0"
            )}
          >
            {lines.length === 0 && !clearing && (
              <div className="animate-rise space-y-3 py-2">
                <p className="text-center text-[12px] leading-relaxed text-inksoft">
                  Namaste — AUra here. Ask about AU Bank FD rates, card blocks, or balances in English, Hindi, Hinglish, Gujarati, or Marathi.
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {QUICK_ASKS.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => void sendMessage(q.prompt)}
                      className="rounded-[3px] border border-line2 bg-paper2 px-2 py-1 font-mono text-[10px] text-inksoft transition-colors hover:border-ink/40 hover:text-ink"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {lines.map((l) =>
              l.who === "user" ? (
                <div key={l.id} className="animate-rise flex justify-end">
                  <div className="max-w-[85%] rounded-[4px] bg-ink px-2.5 py-1.5 text-[12.5px] text-paper">{l.text}</div>
                </div>
              ) : l.who === "agent" ? (
                <p key={l.id} className="animate-rise text-[12.5px] leading-relaxed text-ink">
                  <TypeLine text={l.text} />
                </p>
              ) : (
                <p key={l.id} className="animate-rise border-l border-line pl-2 font-mono text-[10.5px] leading-relaxed text-inksoft">
                  {l.text}
                </p>
              )
            )}
            {busy && (
              <p className="animate-rise flex items-center gap-1.5 text-[11px] text-inksoft">
                <svg viewBox="0 0 16 16" className="agent-yarn h-3.5 w-3.5 shrink-0" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.2" fill="#e7cf9e" />
                  <g fill="none" strokeLinecap="round" strokeWidth="1.1">
                    <path d="M 2.6 5.8 Q 8 2.8 13.4 5.8" stroke="#b99a5e" />
                    <path d="M 1.9 8.6 Q 8 5.9 14.1 8.6" stroke="#f4e6c2" />
                    <path d="M 2.8 11.3 Q 8 9 13.2 11.3" stroke="#b99a5e" />
                    <path d="M 12.6 11.5 q 1.6 1.4 0.8 3" stroke="#b99a5e" />
                  </g>
                </svg>
                AUra is checking…
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="border-t border-line p-2.5"
          >
            <div className="flex items-center gap-2 rounded-[4px] border border-line2 bg-paper2 px-2.5 py-1.5 transition-colors focus-within:border-ink/30">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  armAutoClose();
                }}
                placeholder="ask AUra…"
                aria-label="message AUra"
                className="h-6 flex-1 bg-transparent text-[12.5px] text-ink placeholder:text-inksoft/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="send to AUra"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-ink text-paper transition-opacity hover:opacity-90 disabled:opacity-30"
              >
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M8 13V3M4 7l4-4 4 4" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        ref={headRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        aria-label="AUra, the banking desk assistant — drag to move, click to chat"
        title="AUra — drag me, click to chat"
        className="relative z-10 block cursor-grab touch-none active:cursor-grabbing"
      >
        <DeskHead
          size={56}
          thinking={busy}
          className={cn("text-ink transition-transform", open ? "scale-105" : "hover:scale-105")}
        />
      </button>

      {showBadge && view === "home" && !open && (
        <div className="agent-badge pointer-events-none absolute bottom-auto right-[calc(100%+14px)] top-[-8px] z-0" aria-hidden>
          <span className="flex w-max min-w-[92px] -rotate-2 flex-col items-center rounded-[4px] bg-cleared px-2.5 py-1 text-center font-sans text-[9.5px] font-semibold leading-[1.25] tracking-[0.02em] text-cleared-contrast">
            <span>Ask AUra</span>
            <span>12 AU Bank languages</span>
          </span>
        </div>
      )}
    </div>
  );
}
