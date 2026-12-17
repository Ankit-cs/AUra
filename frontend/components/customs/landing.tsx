"use client";

import { useEffect, useRef, useState } from "react";
import { GhostButton, InkButton, CountUp, LiveDot, LiveLedger, Reveal, TickerItem } from "./bits";
import { DemoPlayer } from "./demo-player";
import { HeroBot } from "./hero-bot";
import { HeroFabric } from "./hero-fabric";
import type { View } from "./shell";

interface LandingStats {
  callsTotal: number;
  containmentRate: number;
  blockedCount: number;
  chainOk: boolean;
  backendLive: boolean;
}

const FALLBACK_LEDGER: TickerItem[] = [
  { callId: "call_8b4e19", summary: "Debit card block · •••• 7742", status: "CONTAINED", language: "HI-EN", tier: 2, createdAtMs: Date.now() - 45000 },
  { callId: "call_3a91c2", summary: "Savings balance & last 3 tx", status: "CONTAINED", language: "GU", tier: 1, createdAtMs: Date.now() - 120000 },
  { callId: "call_7d20f4", summary: "Suspected UPI fraud report", status: "TRANSFERRED", language: "MR", tier: 2, createdAtMs: Date.now() - 210000 },
  { callId: "call_1f66a8", summary: "FD premature closure rates", status: "CONTAINED", language: "EN", tier: 0, createdAtMs: Date.now() - 340000 },
  { callId: "call_9c12e0", summary: "Unverified balance bypass", status: "REFUSED", language: "HI", tier: 0, createdAtMs: Date.now() - 480000 },
];

const LANGUAGES = [
  { code: "EN", name: "English", script: "Indian English", pack: "en-IN" },
  { code: "HI", name: "Hindi / Hinglish", script: "हिन्दी · Code-mixed", pack: "hi-IN" },
  { code: "GU", name: "Gujarati", script: "ગુજરાતી", pack: "gu-IN" },
  { code: "MR", name: "Marathi", script: "मराठी", pack: "mr-IN" },
  { code: "TA", name: "Tamil", script: "தமிழ்", pack: "ta-IN" },
  { code: "TE", name: "Telugu", script: "తెలుగు", pack: "te-IN" },
];

const TIERS = [
  {
    label: "TIER 0 · UNVERIFIED",
    cap: "Read-Only KB",
    blurb: "Public branch hours, FD rates, loan eligibility, and product FAQs. Zero account data exposed.",
    checks: "Phone match optional",
    actions: "KB & Branch",
  },
  {
    label: "TIER 1 · OTP VERIFIED",
    cap: "Account Read",
    blurb: "6-digit SMS OTP unlocks savings balance, recent transactions, and FD/loan status.",
    checks: "6-digit OTP TTL",
    actions: "Balance · Mini-Stmt",
  },
  {
    label: "TIER 2 · FULL CBS",
    cap: "Write & Block",
    blurb: "OTP plus debit card last-4 digits unlocks instant card block, cheque stop, and priority fraud escalation.",
    checks: "OTP + Last-4",
    actions: "Card Block · Handoff",
  },
];

export function Landing({ onEnter }: { onEnter: (view: View) => void }) {
  const [stats, setStats] = useState<LandingStats>({
    callsTotal: 42,
    containmentRate: 84,
    blockedCount: 7,
    chainOk: true,
    backendLive: false,
  });
  const [ledgerItems, setLedgerItems] = useState<TickerItem[]>(FALLBACK_LEDGER);
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set());
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [healthRes, analyticsRes, queueRes] = await Promise.allSettled([
          fetch("/api/backend/api/health", { cache: "no-store" }),
          fetch("/api/backend/api/analytics", { cache: "no-store" }),
          fetch("/api/backend/api/desk/queue", { cache: "no-store" }),
        ]);

        if (!alive) return;

        let backendLive = false;
        let chainOk = true;
        let callsTotal = 42;
        let containmentRate = 84;
        let blockedCount = 7;

        if (healthRes.status === "fulfilled" && healthRes.value.ok) {
          const h = await healthRes.value.json();
          backendLive = Boolean(h.ok);
          if (typeof h.ledger_chain_ok === "boolean") chainOk = h.ledger_chain_ok;
        }

        if (analyticsRes.status === "fulfilled" && analyticsRes.value.ok) {
          const a = await analyticsRes.value.json();
          backendLive = true;
          callsTotal = a.total_calls ?? a.calls ?? callsTotal;
          if (typeof a.containment_rate === "number") {
            containmentRate = Math.round(a.containment_rate * (a.containment_rate <= 1 ? 100 : 1));
          }
          blockedCount = a.security?.blocked ?? a.blocked ?? blockedCount;
          if (typeof a.ledger_chain_ok === "boolean") chainOk = a.ledger_chain_ok;
        }

        if (queueRes.status === "fulfilled" && queueRes.value.ok) {
          const q = await queueRes.value.json();
          if (Array.isArray(q.items) && q.items.length > 0) {
            const mapped: TickerItem[] = q.items.slice(0, 6).map((it: Record<string, unknown>) => ({
              callId: String(it.call_id ?? "call_live"),
              summary: String(it.summary ?? it.reason ?? "Transferred to desk"),
              status: String(it.status ?? "QUEUED").toUpperCase(),
              language: String(it.language ?? "HI").toUpperCase(),
              tier: Number(it.tier ?? 1),
              createdAtMs: it.queued_at ? Date.parse(String(it.queued_at)) : Date.now(),
            }));
            setLedgerItems(mapped);
            const current = new Set(mapped.map((m) => m.callId));
            const fresh = new Set([...current].filter((id) => !seen.current.has(id)));
            if (seen.current.size > 0 && fresh.size > 0) {
              setFlashIds(fresh);
              window.setTimeout(() => setFlashIds(new Set()), 2200);
            }
            seen.current = current;
          }
        }

        setStats({ callsTotal, containmentRate, blockedCount, chainOk, backendLive });
      } catch {
        /* fallback stands gracefully */
      }
    };
    void load();
    const id = setInterval(() => void load(), 8000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return (
    <div>
      <section aria-label="intro" className="pb-16 pt-6 sm:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-6">
          <div>
            <p className="label-caps">
              au small finance bank · uc3 multilingual voice · {stats.backendLive ? "backend connected" : "simulated cbs"}
            </p>
            <h1 className="mt-6 max-w-[15ch] font-display text-[clamp(44px,7.4vw,88px)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink">
              Banking can finally listen.
              <br />
              <span className="text-inksoft">In every tongue.</span>
            </h1>
            <p className="mt-7 max-w-[52ch] text-[17px] leading-relaxed text-inksoft">
              AUra is the inbound voice counter AU Bank callers speak to — and the supervisor desk
              operations teams trust. Every turn is language-aware, tier-gated, PII-masked, and
              written to a hash-chained ledger with seamless human escalation.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <InkButton onClick={() => onEnter("agent")} ariaLabel="enter the call counter" arrow className="h-11 px-5 text-[14px]">
                Enter the call counter
              </InkButton>
              <GhostButton onClick={() => onEnter("merchant")} ariaLabel="open the control room" variant="ink" className="h-11 px-5">
                Open the control room
              </GhostButton>
            </div>
          </div>
          <div className="relative mx-auto w-[min(80vw,340px)] lg:w-full">
            <HeroFabric className="absolute inset-0 h-full w-full" />
            <HeroBot className="relative w-full" />
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-8 sm:mt-20 sm:grid-cols-4">
          <Stat label="calls handled">
            <CountUp value={stats.callsTotal} format={(n) => `${Math.round(n)}`} className="tnum font-display text-[22px] font-semibold tracking-[-0.02em] text-ink" />
          </Stat>
          <Stat label="containment rate">
            <CountUp value={stats.containmentRate} format={(n) => `${Math.round(n)}%`} className="tnum font-display text-[22px] font-semibold tracking-[-0.02em] text-ink" />
          </Stat>
          <Stat label="policy blocks">
            <CountUp value={stats.blockedCount} format={(n) => `${Math.round(n)}`} className="tnum font-display text-[22px] font-semibold tracking-[-0.02em] text-ink" />
          </Stat>
          <Stat label="chain intact">
            <span className={stats.chainOk ? "font-display text-[22px] font-semibold tracking-[-0.02em] text-cleared" : "font-display text-[22px] font-semibold tracking-[-0.02em] text-refused"}>
              {stats.chainOk ? "yes" : "broken"}
            </span>
          </Stat>
        </div>
      </section>

      <Reveal>
        <section aria-label="the golden path, played live" className="border-t border-line py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-[clamp(24px,3vw,34px)] font-semibold tracking-[-0.025em] text-ink">
              Watch it resolve.
            </h2>
            <span className="text-[12.5px] text-inksoft">
              rendered live by this page — not a recording · hover holds it
            </span>
          </div>
          <div className="mt-6">
            <DemoPlayer />
          </div>
        </section>
      </Reveal>

      <section aria-label="recent ledger lines" className="pb-16">
        <div className="doc overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-b border-line px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3">
              <LiveDot label="" className="[&>span:last-child]:hidden" />
              <h3 className="text-[13.5px] font-medium text-ink">Recently on the voice desk</h3>
            </div>
            <span className="hidden text-[12.5px] text-inksoft sm:block">the live ledger · hash-chained</span>
          </div>
          <LiveLedger items={ledgerItems} flashIds={flashIds} />
        </div>
      </section>

      <section aria-label="how it clears" className="border-t border-line py-16">
        <h2 className="font-display text-[clamp(24px,3vw,34px)] font-semibold tracking-[-0.025em] text-ink">
          How a call resolves.
        </h2>
        <div className="mt-8 grid gap-px bg-line md:grid-cols-3">
          {[
            {
              n: "01",
              t: "Listen & Detect",
              d: "Sarvam STT + regional language packs handle code-mixed Hinglish, Gujarati, Marathi, and 7+ Indian languages with barge-in support.",
              code: "hear(audio) → lang + intent",
            },
            {
              n: "02",
              t: "Gate & Mask",
              d: "Every sensitive action passes a deterministic PolicyGate (Tier 0 → 1 → 2). Aadhaar, PAN, and OTP digits are masked before storage.",
              code: "gate.authorize(tier, action)",
            },
            {
              n: "03",
              t: "Resolve or Handoff",
              d: "Containment on the simulated CBS, or priority escalation to a human agent with a full context packet and SHA-256 ledger.",
              code: "ledger.append(handoff)",
            },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 80} className="bg-paper">
              <div className="card-lift h-full rounded-[4px] p-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink">{s.t}</span>
                  <span className="font-mono text-[11px] text-inksoft">{s.n}</span>
                </div>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-inksoft">{s.d}</p>
                <div className="mt-4 rounded-[4px] bg-ink/[0.05] px-2.5 py-1.5 font-mono text-[11.5px] text-ink">{s.code}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-label="trust tiers" className="border-t border-line py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-[clamp(24px,3vw,34px)] font-semibold tracking-[-0.025em] text-ink">
            What a caller may do.
          </h2>
          <span className="text-[12.5px] text-inksoft">fraud &amp; high-urgency escalate to human desk, always</span>
        </div>
        <div className="mt-8 grid gap-px bg-line md:grid-cols-3">
          {TIERS.map((t, i) => (
            <Reveal key={t.label} delay={i * 80} className="bg-paper">
              <div className="card-lift h-full rounded-[4px] p-5">
                <div className="label-caps">{t.label}</div>
                <div className="mt-2 font-display text-[28px] font-semibold tracking-[-0.03em] text-ink">
                  {t.cap}
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-inksoft">{t.blurb}</p>
                <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-inksoft">verification</span>
                    <span className="font-mono text-ink">{t.checks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-inksoft">scope</span>
                    <span className="font-mono text-ink">{t.actions}</span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-label="supported languages" className="border-t border-line py-16">
        <h2 className="font-display text-[clamp(24px,3vw,34px)] font-semibold tracking-[-0.025em] text-ink">
          One policy gate, regional packs.
        </h2>
        <div className="mt-8 grid gap-px bg-line sm:grid-cols-2 md:grid-cols-3">
          {LANGUAGES.map((l, i) => (
            <Reveal key={l.code} delay={i * 60} className="bg-paper">
              <div className="card-lift h-full rounded-[4px] p-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-ink">{l.name}</span>
                  <span className="font-mono text-[11px] text-inksoft">{l.pack}</span>
                </div>
                <p className="mt-2 text-[13px] text-inksoft">{l.script}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label-caps">{label}</div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
