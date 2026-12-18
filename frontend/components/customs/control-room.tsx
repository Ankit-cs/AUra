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
                    filter === f ? "bg-ink text-paper" : "text-inksoft hover:text-ink"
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
                  max={25}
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

      <RoiCalculator />
    </div>
  );
}
