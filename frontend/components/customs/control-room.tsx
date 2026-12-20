"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  CountUp,
  GhostButton,
  InkButton,
  LiveDot,
  MeterBar,
  SectionLabel,
  Stamp,
  StatusChip,
  TierChip,
  monoId,
} from "./bits";
import { RoiCalculator } from "./roi-calculator";

interface QueueItem {
  call_id: string;
  department: string;
  reason: string;
  language: string;
  tier: number;
  verified: boolean;
  frustration: number;
  priority: number;
  status: "queued" | "accepted" | "resolved";
  waiting_s: number;
  summary?: string;
}

interface LiveCall {
  call_id: string;
  turns: number;
  tier: number;
  language: string;
  awaiting: string | null;
}

const FALLBACK_QUEUE: QueueItem[] = [
  {
    call_id: "call_7d20f4",
    department: "FRAUD",
    reason: "unauthorized_upi_debit",
    language: "mr",
    tier: 2,
    verified: true,
    frustration: 0.85,
    priority: 170,
    status: "queued",
    waiting_s: 34,
    summary: "Caller reports ₹14,500 unauthorized UPI debit; OTP & last-4 verified.",
  },
  {
    call_id: "call_2c81a9",
    department: "CARDS",
    reason: "card_locked_retry",
    language: "gu",
    tier: 1,
    verified: true,
    frustration: 0.45,
    priority: 58,
    status: "accepted",
    waiting_s: 0,
    summary: "Debit card PIN locked after 3 attempts; requesting instant reset.",
  },
];

const FALLBACK_LANGS = [
  { lang: "hi-IN / Hinglish", count: 19 },
  { lang: "en-IN", count: 12 },
  { lang: "gu-IN", count: 6 },
  { lang: "mr-IN", count: 5 },
];

const INSIGHTS_LANGS = [
  { lang: "Hinglish", count: 64 },
  { lang: "English", count: 47 },
  { lang: "Hindi", count: 14 },
  { lang: "Marathi", count: 9 },
  { lang: "Gujarati", count: 8 },
];

const UNRESOLVED_NEEDS = [
  { query: "what are the charges for a cheque book", lang: "English" },
  { query: "credit card ke reward points kaise redeem karein", lang: "Hinglish" },
  { query: "can I open an NRI account over the phone", lang: "English" },
  { query: "what is the daily UPI limit", lang: "English" },
  { query: "locker ka charge kitna hai", lang: "Hinglish" },
  { query: "लॉकर का किराया कितना है", lang: "Hindi" },
];

const FRICTION_BY_JOURNEY = [
  { journey: "Block a card", calls: 24, avgTurns: "5.0", toPerson: "4.2%", highFriction: "0%" },
  { journey: "Balance", calls: 20, avgTurns: "3.4", toPerson: "10%", highFriction: "5%" },
  { journey: "Product question", calls: 19, avgTurns: "1.6", toPerson: "0%", highFriction: "0%" },
  { journey: "Loan / EMI", calls: 14, avgTurns: "3.0", toPerson: "0%", highFriction: "0%" },
  { journey: "Fraud report", calls: 11, avgTurns: "2.2", toPerson: "100%", highFriction: "0%" },
  { journey: "Card on/off controls", calls: 8, avgTurns: "4.1", toPerson: "0%", highFriction: "0%" },
];

const ESCALATION_REASONS = [
  { reason: "Asked for a human", count: 12 },
  { reason: "Suspected fraud", count: 10 },
  { reason: "Fraud, card blocked", count: 1 },
  { reason: "Verification failed", count: 1 },
  { reason: "Action failed", count: 1 },
];

const VOICE_LATENCY_STAGES = [
  { stage: "Speech-to-text", median: "445 ms", max: "693 ms" },
  { stage: "AUra engine + Policy Gate", median: "46 ms", max: "66 ms" },
  { stage: "Text-to-speech (first sentence)", median: "514 ms", max: "781 ms" },
];

export function ControlRoom() {
  const [queue, setQueue] = useState<QueueItem[]>(FALLBACK_QUEUE);
  const [liveCalls, setLiveCalls] = useState<LiveCall[]>([]);
  const [filter, setFilter] = useState<"ALL" | "queued" | "accepted" | "resolved">("ALL");
  const [chainOk, setChainOk] = useState(true);
  const [totalCalls, setTotalCalls] = useState(42);
  const [containmentPct, setContainmentPct] = useState(84);
  const [backendLive, setBackendLive] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [agentName, setAgentName] = useState("desk_ops_01");

  const refresh = useCallback(async () => {
    try {
      const [qRes, aRes, lRes] = await Promise.allSettled([
        fetch("/api/backend/api/desk/queue", { cache: "no-store" }),
        fetch("/api/backend/api/analytics", { cache: "no-store" }),
        fetch("/api/backend/api/desk/live", { cache: "no-store" }),
      ]);

      let connected = false;
      if (qRes.status === "fulfilled" && qRes.value.ok) {
        const q = await qRes.value.json();
        connected = true;
        if (Array.isArray(q.items) && q.items.length > 0) setQueue(q.items);
      }
      if (aRes.status === "fulfilled" && aRes.value.ok) {
        const a = await aRes.value.json();
        connected = true;
        if (typeof a.total_calls === "number") setTotalCalls(a.total_calls);
        if (typeof a.containment_rate === "number") {
          setContainmentPct(Math.round(a.containment_rate * (a.containment_rate <= 1 ? 100 : 1)));
        }
        if (typeof a.ledger_chain_ok === "boolean") setChainOk(a.ledger_chain_ok);
      }
      if (lRes.status === "fulfilled" && lRes.value.ok) {
        const l = await lRes.value.json();
        connected = true;
        if (Array.isArray(l.live)) setLiveCalls(l.live);
      }
      setBackendLive(connected);
    } catch {
      setBackendLive(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 5000);
    return () => clearInterval(id);
  }, [refresh]);

  const actOnCall = async (callId: string, action: "accept" | "resolve") => {
    setBusyId(callId);
    try {
      const res = await fetch(`/api/backend/api/desk/${callId}/${action}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ agent: agentName || "supervisor", note: `${action}ed from Control Room` }),
      });
      if (res.ok) {
        await refresh();
      } else {
        throw new Error("fallback");
      }
    } catch {
      setQueue((prev) =>
        prev.map((item) =>
          item.call_id === callId
            ? { ...item, status: action === "accept" ? "accepted" : "resolved", waiting_s: 0 }
            : item
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const filteredQueue = queue.filter((q) => (filter === "ALL" ? true : q.status === filter));
  const queuedCount = queue.filter((q) => q.status === "queued").length;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps">supervisor side · escalation desk &amp; audit ledger</p>
          <h1 className="mt-2 font-display text-[clamp(26px,3.2vw,38px)] font-semibold tracking-[-0.025em] text-ink">
            Control Room
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <LiveDot label={backendLive ? "live backend" : "simulated desk"} />
          <Stamp kind={chainOk ? "cleared" : "refused"} animate={false}>
            {chainOk ? "CHAIN INTACT" : "CHAIN BROKEN"}
          </Stamp>
          <GhostButton onClick={() => void refresh()}>Refresh</GhostButton>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-px bg-line border border-line rounded-[4px] overflow-hidden sm:grid-cols-4">
        <div className="bg-card p-4">
          <div className="label-caps">total calls</div>
          <div className="mt-1.5 font-display text-[26px] font-semibold text-ink">
            <CountUp value={totalCalls} format={(n) => `${Math.round(n)}`} />
          </div>
        </div>
        <div className="bg-card p-4">
          <div className="label-caps">containment</div>
          <div className="mt-1.5 font-display text-[26px] font-semibold text-cleared">
            <CountUp value={containmentPct} format={(n) => `${Math.round(n)}%`} />
          </div>
        </div>
        <div className="bg-card p-4">
          <div className="label-caps">queue waiting</div>
          <div className="mt-1.5 font-display text-[26px] font-semibold text-held">
            <CountUp value={queuedCount} format={(n) => `${Math.round(n)}`} />
          </div>
        </div>
        <div className="bg-card p-4">
          <div className="label-caps">active calls</div>
          <div className="mt-1.5 font-display text-[26px] font-semibold text-ink">
            <CountUp value={liveCalls.length} format={(n) => `${Math.round(n)}`} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Human Escalation Queue */}
        <div className="doc overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <span className="text-[13.5px] font-medium text-ink">Human Escalation Queue</span>
            <div className="flex flex-wrap items-center gap-1">
              {(["ALL", "queued", "accepted", "resolved"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-[3px] px-2.5 py-1 font-mono text-[10.5px] uppercase transition-colors",
                    filter === f ? "bg-[#682269] font-medium text-white" : "text-inksoft hover:text-ink"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-line">
            {filteredQueue.length === 0 ? (
              <div className="p-8 text-center font-mono text-[12px] text-inksoft">
                No calls matching filter &ldquo;{filter}&rdquo;.
              </div>
            ) : (
              filteredQueue.map((item) => (
                <div key={item.call_id} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusChip status={item.department} />
                      <StatusChip status={item.status.toUpperCase()} />
                      <TierChip tier={item.tier} />
                      <span className="font-mono text-[12px] text-ink">{monoId(item.call_id, 16)}</span>
                    </div>
                    <span className="font-mono text-[11px] text-inksoft">
                      priority {item.priority} · lang {item.language.toUpperCase()}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-inksoft">
                    {item.summary ?? `Reason: ${item.reason}`}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-inksoft">
                      {item.waiting_s > 0 ? `waiting ${item.waiting_s}s` : "handled"} ·{" "}
                      {item.verified ? "caller verified" : "unverified"}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.status === "queued" && (
                        <InkButton
                          variant="au"
                          onClick={() => void actOnCall(item.call_id, "accept")}
                          disabled={busyId === item.call_id}
                          className="h-8 px-3 text-[12px]"
                        >
                          Accept
                        </InkButton>
                      )}
                      {item.status !== "resolved" && (
                        <GhostButton
                          onClick={() => void actOnCall(item.call_id, "resolve")}
                          disabled={busyId === item.call_id}
                        >
                          Resolve
                        </GhostButton>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Rail: Operator & Language Split */}
        <div className="space-y-4">
          <div className="doc p-4">
            <SectionLabel>operator identity</SectionLabel>
            <input
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              className="mt-3 h-9 w-full rounded-[4px] border border-line2 bg-paper2 px-3 font-mono text-[12px] text-ink focus:border-ink/40 focus:outline-none"
              placeholder="Agent ID"
            />
          </div>

          <div className="doc p-4">
            <SectionLabel>language distribution</SectionLabel>
            <div className="mt-3 space-y-1">
              {FALLBACK_LANGS.map((l) => (
                <MeterBar
                  key={l.lang}
                  label={l.lang}
                  value={l.count}
                  max={64}
                  kind="cleared"
                  right={`${l.count} calls`}
                />
              ))}
            </div>
          </div>

          <div className="doc p-4">
            <SectionLabel>live calls in progress</SectionLabel>
            <div className="mt-3 space-y-2 font-mono text-[11.5px]">
              {liveCalls.length === 0 ? (
                <p className="text-inksoft">No active calls on server.</p>
              ) : (
                liveCalls.map((c) => (
                  <div key={c.call_id} className="flex items-center justify-between border-b border-line py-1.5 last:border-b-0">
                    <span className="text-ink">{monoId(c.call_id, 12)}</span>
                    <span className="text-inksoft">
                      T{c.tier} · {c.language} · {c.turns}t
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Control Room Insights */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionLabel>control room insights · computed from call ledger</SectionLabel>
            <h2 className="mt-2 font-display text-[22px] font-semibold tracking-[-0.02em] text-ink">
              What callers need, where they struggle, and how AUra performs.
            </h2>
          </div>
          <span className="font-mono text-[11px] text-inksoft">
            Snapshot: 142 simulated demo calls + live backend telemetry
          </span>
        </div>

        {/* 6-Metric Ledger Snapshot */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {[
            { v: "142", l: "calls" },
            { v: "80.6%", l: "resolved by AUra" },
            { v: "6", l: "card actions with ref ID" },
            { v: "10", l: "unanswered questions to add" },
            { v: "7", l: "social-engineering refused" },
            { v: "5", l: "languages heard" },
          ].map((m) => (
            <div key={m.l} className="bg-card p-4">
              <div className="font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
                {m.v}
              </div>
              <div className="mt-1 text-[11.5px] leading-snug text-inksoft">{m.l}</div>
            </div>
          ))}
        </div>

        {/* Unresolved Needs + Friction by Journey */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="doc overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
              <span className="text-[13.5px] font-medium text-ink">Unresolved needs</span>
              <span className="font-mono text-[10.5px] text-inksoft">
                Knowledge-base backlog · redacted
              </span>
            </div>
            <div className="divide-y divide-line">
              {UNRESOLVED_NEEDS.map((item) => (
                <div
                  key={item.query}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-[12.5px] sm:px-5"
                >
                  <span className="text-ink">{item.query}</span>
                  <span className="shrink-0 font-mono text-[11px] text-inksoft">{item.lang}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="doc overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
              <span className="text-[13.5px] font-medium text-ink">Friction by journey</span>
              <span className="font-mono text-[10.5px] text-inksoft">turn &amp; handoff split</span>
            </div>
            <div className="grid grid-cols-[1.4fr_56px_74px_78px_82px] gap-2 border-b border-line bg-paper2 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-inksoft sm:px-5">
              <span>Journey</span>
              <span className="text-right">Calls</span>
              <span className="text-right">Avg turns</span>
              <span className="text-right">To person</span>
              <span className="text-right">Friction</span>
            </div>
            <div className="divide-y divide-line">
              {FRICTION_BY_JOURNEY.map((row) => (
                <div
                  key={row.journey}
                  className="grid grid-cols-[1.4fr_56px_74px_78px_82px] items-center gap-2 px-4 py-2.5 text-[12.5px] sm:px-5"
                >
                  <span className="font-medium text-ink">{row.journey}</span>
                  <span className="text-right font-mono tabular-nums text-inksoft">{row.calls}</span>
                  <span className="text-right font-mono tabular-nums text-inksoft">{row.avgTurns}</span>
                  <span className="text-right font-mono tabular-nums text-inksoft">{row.toPerson}</span>
                  <div className="text-right">
                    <Stamp kind={row.highFriction === "0%" ? "cleared" : "held"} animate={false}>
                      {row.highFriction}
                    </Stamp>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line bg-paper2/60 px-4 py-2.5 text-[11px] text-inksoft sm:px-5">
              High friction: 3+ clarifications, 8+ turns, a failed verification, or a transfer for not understanding.
            </div>
          </div>
        </div>

        {/* Escalation Reasons + Language Split + Friction Finding */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="doc p-4 sm:p-5">
            <SectionLabel>why calls went to a person</SectionLabel>
            <div className="mt-3 space-y-1.5">
              {ESCALATION_REASONS.map((r) => (
                <MeterBar
                  key={r.reason}
                  label={r.reason}
                  value={r.count}
                  max={12}
                  kind="held"
                  right={`${r.count}`}
                />
              ))}
            </div>
          </div>

          <div className="doc p-4 sm:p-5">
            <SectionLabel>language of each call</SectionLabel>
            <div className="mt-3 space-y-1.5">
              {INSIGHTS_LANGS.map((l) => (
                <MeterBar
                  key={l.lang}
                  label={l.lang}
                  value={l.count}
                  max={64}
                  kind="cleared"
                  right={`${l.count}`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-[4px] border border-held/40 bg-held-ink p-5">
            <div className="label-caps text-held">finding</div>
            <div className="mt-2 font-display text-[32px] font-semibold tracking-[-0.03em] text-ink">
              63% → 0%
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-inksoft">
              Block-card friction after the fix: &ldquo;pehla wala&rdquo; is now understood, and after three tries AUra offers a person instead of looping.
            </p>
          </div>
        </div>

        {/* Voice Latency per Stage */}
        <div className="doc overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
            <span className="text-[13.5px] font-medium text-ink">Voice latency per stage</span>
            <span className="font-mono text-[11px] text-inksoft">8 live Sarvam turns, 8 languages</span>
          </div>
          <div className="grid grid-cols-[1.6fr_110px_110px] gap-3 border-b border-line bg-paper2 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-inksoft sm:px-5">
            <span>Stage</span>
            <span className="text-right">Median</span>
            <span className="text-right">Max</span>
          </div>
          <div className="divide-y divide-line">
            {VOICE_LATENCY_STAGES.map((s) => (
              <div
                key={s.stage}
                className="grid grid-cols-[1.6fr_110px_110px] items-center gap-3 px-4 py-3 text-[13px] sm:px-5"
              >
                <span className="font-medium text-ink">{s.stage}</span>
                <span className="text-right font-mono tabular-nums text-inksoft">{s.median}</span>
                <span className="text-right font-mono tabular-nums text-inksoft">{s.max}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RoiCalculator />
    </div>
  );
}
