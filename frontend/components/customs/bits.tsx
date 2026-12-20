"use client";

import { ReactNode, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export function inr(paise: number, opts?: { decimals?: boolean }): string {
  const v = paise / 100;
  return `₹${v.toLocaleString("en-IN", {
    minimumFractionDigits: opts?.decimals ? 2 : 0,
    maximumFractionDigits: opts?.decimals ? 2 : 0,
  })}`;
}

export function monoId(id: string, max = 14): string {
  return id.length > max ? id.slice(0, max) + "…" : id;
}

export function DeskHead({
  size = 18,
  thinking = false,
  className,
}: {
  size?: number;
  thinking?: boolean;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("desk-head shrink-0", thinking && "thinking", className)}
    >
      <circle cx="16" cy="16" r="13" fill="currentColor" />
      <g className="desk-eye-g e1">
        <circle className="desk-eye" cx="11.5" cy="14.5" r="2.1" fill="var(--paper)" />
      </g>
      <g className="desk-eye-g e2">
        <circle className="desk-eye" cx="20.5" cy="14.5" r="2.1" fill="var(--paper)" />
      </g>
    </svg>
  );
}

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  const uid = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={`${uid}-b1`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dde3ea" />
        </linearGradient>
        <linearGradient id={`${uid}-b2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9ea7ff" />
          <stop offset="100%" stopColor="#ebd2f7" />
        </linearGradient>
        <linearGradient id={`${uid}-b3`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbe6b4" />
          <stop offset="100%" stopColor="#f4b89c" />
        </linearGradient>
        <linearGradient id={`${uid}-b4`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c7eed9" />
          <stop offset="100%" stopColor="#a3d9c1" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="92" height="92" rx="22" fill="#151517" stroke="#2c2c30" strokeWidth="2" />
      <rect x="21.5" y="36" width="9" height="24" rx="4.5" fill={`url(#${uid}-b1)`} />
      <rect x="36.5" y="27" width="9" height="42" rx="4.5" fill={`url(#${uid}-b2)`} />
      <rect x="51.5" y="20" width="9" height="56" rx="4.5" fill={`url(#${uid}-b3)`} />
      <rect x="66.5" y="35" width="9" height="26" rx="4.5" fill={`url(#${uid}-b4)`} />
    </svg>
  );
}

export type StampKind = "cleared" | "refused" | "held" | "ink" | "sim";

export const STAMP_STYLES: Record<StampKind, string> = {
  cleared: "border-cleared/50 text-cleared bg-cleared/15",
  refused: "border-refused/50 text-refused bg-refused/15",
  held: "border-held/50 text-held bg-held/15",
  ink: "border-ink/25 text-ink bg-ink/[0.05]",
  sim: "border-ink/25 text-ink bg-ink/[0.04]",
};

export function Stamp({
  kind,
  children,
  className,
  animate = true,
  thump = false,
  thumpRotate = 0,
}: {
  kind: StampKind;
  children: ReactNode;
  className?: string;
  animate?: boolean;
  thump?: boolean;
  thumpRotate?: number;
}) {
  const reduce = useReducedMotion();
  if (animate && !reduce) {
    if (thump) {
      return (
        <motion.span
          initial={{ opacity: 0, scale: 1.55, rotate: thumpRotate - 7 }}
          animate={{ opacity: 1, scale: 1, rotate: thumpRotate }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
          className={cn("stamp", STAMP_STYLES[kind], className)}
        >
          {children}
        </motion.span>
      );
    }
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
        className={cn("stamp", STAMP_STYLES[kind], className)}
      >
        {children}
      </motion.span>
    );
  }
  return (
    <span
      className={cn("stamp", STAMP_STYLES[kind], className)}
      style={thump ? { rotate: `${thumpRotate}deg` } : undefined}
    >
      {children}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const map: Record<string, StampKind> = {
    CONTAINED: "cleared",
    VERIFIED: "cleared",
    ALLOW: "cleared",
    RESOLVED: "cleared",
    ANSWER: "cleared",
    QUEUED: "held",
    TRANSFERRED: "held",
    ACCEPTED: "held",
    HANDOFF: "held",
    HOLD_FOR_APPROVAL: "held",
    REFUSED: "refused",
    BLOCKED: "refused",
    FRAUD: "refused",
    FAILED: "refused",
    SIMULATED: "sim",
    SIMULATED_CBS: "sim",
  };
  return <Stamp kind={map[status] ?? "ink"}>{status.replace(/_/g, " ")}</Stamp>;
}

export function TierChip({ tier }: { tier: string | number }) {
  const label = typeof tier === "number" ? `TIER ${tier}` : tier;
  return <span className={cn("stamp", "border-ink/25 text-ink/80 bg-ink/[0.04]")}>{label}</span>;
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <span className="label-caps whitespace-nowrap">{children}</span>
      <span className="hairline flex-1" />
    </div>
  );
}

export function CountUp({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState<number | null>(null);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (value === fromRef.current) return;
    if (reduce) {
      fromRef.current = value;
      const raf = requestAnimationFrame(() => setDisplay(null));
      return () => cancelAnimationFrame(raf);
    }
    const from = fromRef.current;
    const to = value;
    const t0 = performance.now();
    const dur = 620;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(from + (to - from) * eased);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
      else {
        fromRef.current = to;
        setDisplay(null);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      fromRef.current = to;
    };
  }, [value, reduce]);

  return <span className={cn("tnum", className)}>{format(display ?? value)}</span>;
}

export function ManifestRow({
  left,
  right,
  mono,
  className,
}: {
  left: ReactNode;
  right: ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-4 border-b border-line py-2 last:border-b-0",
        mono && "font-mono text-[12.5px]",
        className
      )}
    >
      <span className="min-w-0 truncate text-inksoft">{left}</span>
      <span className="tnum shrink-0 font-medium text-ink">{right}</span>
    </div>
  );
}

export type InkVariant = "ink" | "cleared" | "refused" | "au";

const INK_VARIANTS: Record<InkVariant, string> = {
  ink: "border-transparent bg-ink text-paper hover:bg-ink/90",
  cleared: "border-cleared/60 bg-cleared text-cleared-contrast hover:brightness-110",
  refused: "border-refused/60 bg-refused text-refused-contrast hover:brightness-110",
  au: "border-transparent bg-[#682269] text-white hover:bg-[#521b54]",
};

export function InkButton({
  children,
  onClick,
  disabled,
  type = "button",
  className,
  title,
  variant = "ink",
  arrow = false,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  title?: string;
  variant?: InkVariant;
  arrow?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      title={title}
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "btn-ink group relative inline-flex h-10 items-center justify-center gap-2 rounded-[4px] border px-4 text-[13px] font-medium tracking-[-0.01em]",
        "hover:-translate-y-px active:translate-y-[0.5px]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        "disabled:pointer-events-none disabled:opacity-40",
        INK_VARIANTS[variant],
        className
      )}
    >
      {children}
      {arrow && (
        <span
          aria-hidden
          className="inline-block transition-transform duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-0.5"
        >
          →
        </span>
      )}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  disabled,
  className,
  title,
  active,
  variant = "default",
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  title?: string;
  active?: boolean;
  variant?: "default" | "danger" | "ink";
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "btn-ghost inline-flex h-8 items-center justify-center gap-1.5 rounded-[4px] border bg-transparent px-3 text-[12.5px] font-medium tracking-[-0.01em]",
        "hover:-translate-y-px active:translate-y-[0.5px]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        "disabled:pointer-events-none disabled:opacity-40",
        variant === "default" && "border-line2 text-inksoft hover:border-ink/30 hover:text-ink hover:bg-ink/[0.04]",
        variant === "danger" && "border-refused/30 text-refused hover:border-refused/60 hover:bg-refused-ink",
        variant === "ink" && "border-line2 text-ink hover:border-ink/30 hover:bg-ink/[0.04]",
        active && "border-ink/25 bg-ink/[0.06] text-ink",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-[3px] border border-line2 bg-ink/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-ink">
      {children}
    </kbd>
  );
}

export function MeterBar({
  value,
  max,
  kind = "ink",
  label,
  right,
}: {
  value: number;
  max: number;
  kind?: "ink" | "cleared" | "held" | "refused";
  label: ReactNode;
  right: ReactNode;
}) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  const fill: Record<string, string> = {
    ink: "bg-ink/80",
    cleared: "bg-cleared",
    held: "bg-held",
    refused: "bg-refused",
  };
  return (
    <div className="grid grid-cols-[110px_1fr_86px] items-center gap-3 py-1">
      <span className="truncate font-mono text-[11px] text-inksoft">{label}</span>
      <span className="h-[6px] rounded-full bg-ink/[0.06]">
        <span className={cn("block h-full rounded-full", fill[kind])} style={{ width: `${pct}%` }} />
      </span>
      <span className="tnum text-right font-mono text-[11px] text-ink">{right}</span>
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "-8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  const visible = shown || !!reduce;
  return (
    <div
      ref={ref}
      className={cn("transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.25,1,0.5,1)]", className)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(10px)",
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export function LiveDot({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-inksoft", className)}>
      <span className="pulse-dot" aria-hidden />
      {label}
    </span>
  );
}

export interface TickerItem {
  callId: string;
  summary: string;
  status: string;
  language: string;
  tier: number;
  createdAtMs?: number;
}

const TICKER_STATUS: Record<string, { dot: string; text: string; label: string }> = {
  CONTAINED: { dot: "bg-cleared", text: "text-cleared", label: "contained" },
  VERIFIED: { dot: "bg-cleared", text: "text-cleared", label: "verified" },
  RESOLVED: { dot: "bg-cleared", text: "text-cleared", label: "resolved" },
  TRANSFERRED: { dot: "bg-held", text: "text-held", label: "transferred" },
  QUEUED: { dot: "bg-held", text: "text-held", label: "queued" },
  REFUSED: { dot: "bg-refused", text: "text-refused", label: "refused" },
  BLOCKED: { dot: "bg-refused", text: "text-refused", label: "blocked" },
};

export function LiveLedger({
  items,
  flashIds,
}: {
  items: TickerItem[];
  flashIds?: Set<string>;
}) {
  const rows = items.slice(0, 6);
  return (
    <div>
      <ul className="divide-y divide-line">
        {rows.map((it) => {
          const s = TICKER_STATUS[it.status] ?? {
            dot: "bg-ink/40",
            text: "text-inksoft",
            label: it.status.replace(/_/g, " ").toLowerCase(),
          };
          const fresh = flashIds?.has(it.callId);
          return (
            <li
              key={it.callId}
              className={cn(
                "flex items-center gap-3 px-4 py-[11px] sm:px-5",
                fresh ? "row-fresh" : "animate-rise"
              )}
            >
              <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", s.dot)} aria-hidden />
              <span suppressHydrationWarning className="tnum w-[92px] shrink-0 font-mono text-[11px] text-inksoft">
                {it.createdAtMs
                  ? new Date(it.createdAtMs).toLocaleTimeString("en-IN", { hour12: false })
                  : monoId(it.callId, 11)}
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-ink">
                {monoId(it.callId, 14)} · {it.summary}
              </span>
              <span className="tnum hidden shrink-0 font-mono text-[11px] text-inksoft sm:inline">
                T{it.tier}
              </span>
              <span className={cn("shrink-0 text-[12px] font-medium", s.text)}>{s.label}</span>
              <span className="hidden w-16 shrink-0 text-right font-mono text-[10px] uppercase text-inksoft sm:block">
                {it.language}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-2.5 text-[11.5px] text-inksoft sm:px-5">
        <span className="tnum">{rows.length} calls shown · PII masked at ingestion</span>
        <span>same lines the control room shows · hash-chained</span>
      </div>
    </div>
  );
}
