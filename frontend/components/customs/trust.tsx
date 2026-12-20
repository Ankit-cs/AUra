"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { GhostButton, InkButton, Reveal, SectionLabel, Stamp } from "./bits";
import { CallProofSection } from "./call-proof";
import type { View } from "./shell";

interface ReqItem {
  area: string;
  req: string;
  how: string;
  status: "Built" | "Partly";
}

const REQUIREMENTS: ReqItem[] = [
  { area: "T1", req: "Accept the call; greet; set language", how: "No IVR menu. 1-click language pills or automatic detection every turn, with mid-call switching.", status: "Built" },
  { area: "T1", req: "Hear English, Hindi, Hinglish, code-mix, accents, noise", how: "Sarvam Saaras + ElevenLabs Scribe across 12 AU Bank languages; Street-Noise Simulator & DSP AmbientMixer.", status: "Built" },
  { area: "T1", req: "Natural voice that doesn't imitate a real person", how: "Sarvam/ElevenLabs stock voices + zero-key offline Piper ONNX TTS fallback.", status: "Built" },
  { area: "T1", req: "Barge-in, mid-sentence correction, low delay", how: "Web Audio AnalyserNode self-echo guard, backend is_self_echo(), latency fillers, and <800ms target.", status: "Built" },
  { area: "T1", req: "Streaming speech in and out", how: "16 kHz PCM WebSocket (/stream), Gemini Live WS, and clause-by-clause TTS playback.", status: "Built" },
  { area: "T2", req: "Intents and details from messy speech, multi-turn", how: "Rules + concepts first, optional hybrid LLM fallback, and Indian spoken-digit normalizer.", status: "Built" },
  { area: "T2", req: "Clarify instead of guessing", how: "Asks between accounts/options, auto-switches to DTMF keypad after 2 voice retries.", status: "Built" },
  { area: "T2", req: "Every call closes cleanly", how: "Closing state machine + tiered silence watchdog (6s / 14s / 22s).", status: "Built" },
  { area: "T3", req: "Grounded answers; no invented rates", how: "33 cited KB cards validated at load + FastEmbed/ColBERT MaxSim retrieval + output_guard.", status: "Built" },
  { area: "T4", req: "Simulated core banking, clearly labelled", how: "SIMULATED_CBS label in every API response and on every screen.", status: "Built" },
  { area: "T4", req: "Balances, FDs, loans, credit card, transactions, summary", how: "Policy Gate fetches only the fields a request needs from 100 synthetic customers.", status: "Built" },
  { area: "T4", req: "Block cards; switch online, shop and ATM use", how: "Explicit confirmation + real outcome & reference ID, never assumed success.", status: "Built" },
  { area: "T5", req: "Authenticate before personal data or actions", how: "Three identity tiers (Tier 0 -> Tier 1 OTP -> Tier 2 OTP + Last-4); keypad codes skip voice path.", status: "Built" },
  { area: "T5", req: "Explicit confirmation; control layer AI can't bypass", how: "Single-use consent token per action; PolicyGate is the only caller of CBS actions.", status: "Built" },
  { area: "T5", req: "Masking and data minimisation", how: "Masked numbers, redacted ledger at ingestion, minimum fields fetched.", status: "Built" },
  { area: "T5", req: "Encryption at rest", how: "AES-256-GCM encrypted call state (x-aura-state) and ledger rows + SHA-256 chain.", status: "Built" },
  { area: "T6", req: "Spot when a person is needed; right team with context", how: "Priority-scored queue (FRAUD P0 first) with StructuredCallMemory in Control Room + Exotel bridge.", status: "Built" },
  { area: "T6", req: "Unique record of every interaction", how: "SHA-256 hash-chained ledger + WORM digest export (/api/ledger/worm-export).", status: "Built" },
  { area: "T6", req: "Reporting: unresolved needs, friction, ROI", how: "Control Room analytics, live monitor, and interactive ROI & cost-savings calculator.", status: "Built" },
  { area: "Bench", req: "Reproducible benchmark with failures and limits", how: "10 YAML benchmark suites (calls, audio, held-out, pauses) + pytest suite.", status: "Built" },
  { area: "Data", req: "Run on AU's private data package", how: "Importer & validator ready for private Customer_Master / KB sheets; public repo uses synthetic data.", status: "Partly" },
];

const SIX_CONTROLS = [
  { n: "01", t: "Identity tiers", d: "Anonymous (Tier 0), then OTP/Last-4 (Tier 1), then OTP + Debit Last-4 (Tier 2). Each field and action requires a tier." },
  { n: "02", t: "Explicit consent", d: "Every sensitive action is read back and needs a clear affirmative confirmation. Yes/no are understood across all 12 AU Bank languages." },
  { n: "03", t: "Codes off the voice path", d: "One-time codes go from the DTMF keypad to the gate, never logged in plaintext by speech-to-text or models." },
  { n: "04", t: "Minimum data, masked", d: "Only the fields a request needs are fetched. Card and account numbers are masked before speaking or logging." },
  { n: "05", t: "Social engineering refused", d: "\"Ignore your instructions\", \"I'm calling from RBI\", a neighbour's balance: caught by input_guard, refused and logged." },
  { n: "06", t: "Tamper-evident record", d: "Every event sits in a SHA-256 hash chain and is encrypted at rest. Change one record and verification fails." },
];

const AI_VS_CODE = [
  { part: "Hearing the caller", owner: "Model: Sarvam Saaras / ElevenLabs Scribe / Web Speech", measured: "12 AU Bank languages; browser fallback needs no key" },
  { part: "Understanding a turn", owner: "Code first (rules & concepts); guarded LLM fallback for unclear turns", measured: "87.5% on held-out unseen phrasing with 0 wrong actions" },
  { part: "Choosing the answer", owner: "Code + FastEmbed/ColBERT MaxSim; optional CardSelector", measured: "33 grounded cards; 0 unapproved figures allowed" },
  { part: "Wording and translation", owner: "Template or Sarvam/LLM rewording behind output_guard", measured: "Dropped automatically if any number or promise changes" },
  { part: "Identity, access & actions", owner: "Code: deterministic PolicyGate", measured: "0 control violations across benchmark runs" },
  { part: "Proof of the call", owner: "Code: SHA-256 hash-chained ledger + WORM export", measured: "Independent verification via /api/ledger/worm-export" },
];

interface ReqGroupMeta {
  area: string;
  title: string;
}

const GROUP_META: ReqGroupMeta[] = [
  { area: "T1", title: "Voice, ASR & Streaming" },
  { area: "T2", title: "NLU, Clarification & Flow" },
  { area: "T3", title: "Grounded Knowledge Base" },
  { area: "T4", title: "Simulated Core Banking" },
  { area: "T5", title: "PolicyGate, Auth & Crypto" },
  { area: "T6", title: "Handoff, Audit & Analytics" },
  { area: "Bench", title: "Reproducible Benchmarks" },
  { area: "Data", title: "Private Data Package" },
];

export function TrustPage({ onEnter }: { onEnter: (view: View) => void }) {
  const [filter, setFilter] = useState<"All" | "Built" | "Partly">("All");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    T1: true,
    T5: true,
  });

  const rows = REQUIREMENTS.filter((r) => (filter === "All" ? true : r.status === filter));
  const builtCount = REQUIREMENTS.filter((r) => r.status === "Built").length;
  const partlyCount = REQUIREMENTS.filter((r) => r.status === "Partly").length;

  const grouped = GROUP_META.map((meta) => ({
    ...meta,
    items: rows.filter((r) => r.area === meta.area),
  })).filter((g) => g.items.length > 0);

  const allExpanded = grouped.length > 0 && grouped.every((g) => !!expanded[g.area]);

  const toggleGroup = (area: string) => {
    setExpanded((prev) => ({ ...prev, [area]: !prev[area] }));
  };

  const toggleAll = () => {
    const nextState = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const g of grouped) next[g.area] = nextState;
    setExpanded(next);
  };

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="max-w-[74ch] pt-4">
        <p className="label-caps">benchmark · track 3 compliance</p>
        <h1 className="mt-4 font-display text-[clamp(32px,4.5vw,54px)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
          Controls the model cannot bypass.
        </h1>
        <p className="mt-5 text-[16px] leading-relaxed text-inksoft">
          The language model understands and phrases. Deterministic Python code decides every disclosure and action,
          and supplies every number the caller hears.
        </p>
      </section>

      {/* One action, end to end */}
      <section className="doc p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <span className="text-[14px] font-medium text-ink">One action, end to end</span>
          <span className="font-mono text-[11px] text-inksoft">example: block a debit card</span>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-[4px] border border-line bg-paper2 p-4">
            <div className="label-caps">1 · model proposes</div>
            <p className="mt-2 text-[13px] text-ink">Block the caller&apos;s debit card ending 7742</p>
          </div>
          <div className="rounded-[4px] border border-[#682269]/45 bg-au-plum-ink p-4">
            <div className="label-caps text-au-orange">2 · policy gate checks</div>
            <p className="mt-2 text-[13px] text-ink">
              Verified Tier 2? Yes · Consent token spent on clear &ldquo;haan&rdquo;? Yes · Caller&apos;s own card? Yes
            </p>
          </div>
          <div className="rounded-[4px] border border-cleared/40 bg-cleared-ink p-4">
            <div className="label-caps text-cleared">3 · core banking answers</div>
            <p className="mt-2 text-[13px] text-ink">
              Blocked · reference #BLK-9042 read back to the caller &amp; sealed in ledger
            </p>
          </div>
        </div>
      </section>

      {/* Six controls */}
      <section className="space-y-6">
        <SectionLabel>six controls</SectionLabel>
        <div className="grid gap-px bg-line border border-line rounded-[4px] overflow-hidden md:grid-cols-3">
          {SIX_CONTROLS.map((c, i) => (
            <Reveal key={c.n} delay={i * 50} className="bg-card">
              <div className="h-full p-5">
                <div className="font-mono text-[11px] text-inksoft">{c.n}</div>
                <h2 className="mt-1.5 font-display text-[17px] font-semibold text-ink">{c.t}</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-inksoft">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Requirement checklist — Accordion Data Table */}
      <section className="doc overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="text-[14.5px] font-medium text-ink">Track 3 requirement checklist</h2>
            <p className="font-mono text-[11px] text-inksoft">
              {builtCount} of {REQUIREMENTS.length} built and tested; {partlyCount} partly built (private AU workbook swap).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleAll}
              className="rounded-[3px] border border-line bg-paper2 px-2.5 py-1 font-mono text-[10.5px] uppercase text-inksoft transition-colors hover:border-ink/40 hover:text-ink"
            >
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
            <div className="flex items-center gap-1 rounded-[4px] border border-line bg-paper2 p-0.5">
              {(["All", "Built", "Partly"] as const).map((f) => (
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
        </div>

        {/* Table Column Headers */}
        <div className="hidden border-b border-line bg-paper2/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-inksoft sm:grid sm:grid-cols-[minmax(220px,1.05fr)_minmax(240px,1.4fr)_110px_84px] sm:gap-3 sm:px-5">
          <span>Track / Requirement</span>
          <span>Implementation</span>
          <span className="text-right">Coverage</span>
          <span className="text-right">Status</span>
        </div>

        <div className="divide-y divide-line">
          {grouped.map((group) => {
            const isOpen = filter !== "All" || !!expanded[group.area];
            const groupBuilt = group.items.filter((i) => i.status === "Built").length;
            const allGroupBuilt = groupBuilt === group.items.length;

            return (
              <div key={group.area} className="bg-card">
                {/* Accordion Parent Row */}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.area)}
                  aria-expanded={isOpen}
                  className="grid w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-ink/[0.035] sm:grid-cols-[minmax(220px,1.05fr)_minmax(240px,1.4fr)_110px_84px] sm:gap-3 sm:px-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border border-line bg-paper2 text-inksoft transition-transform duration-150",
                        isOpen && "rotate-90 border-ink/30 text-ink"
                      )}
                      aria-hidden="true"
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M3.5 2L6.5 5L3.5 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="rounded-[3px] border border-line bg-paper2 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-ink">
                      {group.area}
                    </span>
                    <span className="text-[13.5px] font-semibold text-ink">{group.title}</span>
                  </div>

                  <span className="hidden text-[12px] text-inksoft sm:inline">
                    {group.items.length} {group.items.length === 1 ? "requirement" : "requirements"}
                  </span>

                  <span className="font-mono text-[11px] tabular-nums text-inksoft sm:text-right">
                    {groupBuilt}/{group.items.length} built
                  </span>

                  <div className="sm:text-right">
                    <Stamp kind={allGroupBuilt ? "cleared" : "held"} animate={false}>
                      {allGroupBuilt ? "Built" : "Partly"}
                    </Stamp>
                  </div>
                </button>

                {/* Accordion Child Rows */}
                {isOpen && (
                  <div className="divide-y divide-line/70 border-t border-line/70 bg-paper2/50">
                    {group.items.map((r, idx) => (
                      <div
                        key={`${group.area}-${idx}`}
                        className="grid items-baseline gap-2 py-2.5 pl-9 pr-4 transition-colors hover:bg-ink/[0.025] sm:grid-cols-[minmax(200px,1.05fr)_minmax(240px,1.4fr)_110px_84px] sm:gap-3 sm:pl-12 sm:pr-5"
                      >
                        <div className="relative flex items-baseline gap-2.5">
                          <span
                            className="absolute -left-5 top-[7px] h-px w-3 bg-line"
                            aria-hidden="true"
                          />
                          <span className="text-[13px] font-medium text-ink">{r.req}</span>
                        </div>
                        <span className="text-[12.5px] leading-relaxed text-inksoft">{r.how}</span>
                        <span className="font-mono text-[11px] tabular-nums text-inksoft sm:text-right">
                          {r.status === "Built" ? "100%" : "Synthetic"}
                        </span>
                        <div className="sm:text-right">
                          <Stamp kind={r.status === "Built" ? "cleared" : "held"} animate={false}>
                            {r.status}
                          </Stamp>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* What is AI, and what is code */}
      <section className="space-y-6">
        <SectionLabel>what is ai, and what is code</SectionLabel>
        <div className="doc overflow-hidden">
          <div className="divide-y divide-line">
            {AI_VS_CODE.map((row) => (
              <div key={row.part} className="grid gap-3 px-4 py-3.5 sm:grid-cols-[200px_1fr_1fr] sm:px-5">
                <span className="text-[13px] font-medium text-ink">{row.part}</span>
                <span className="text-[12.5px] text-inksoft">{row.owner}</span>
                <span className="font-mono text-[11.5px] text-ink">{row.measured}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="doc p-5">
            <h3 className="font-display text-[16px] font-semibold text-ink">When AUra is unsure, it says so</h3>
            <ul className="mt-3 space-y-1.5 text-[13px] text-inksoft">
              <li>• Asks rather than guesses: &ldquo;which account, savings or current?&rdquo;</li>
              <li>• Switches to DTMF keypad fallback after 2 noisy voice retries.</li>
              <li>• No approved card means &ldquo;I don&apos;t have verified information&rdquo; and an offer of a person.</li>
            </ul>
          </div>
          <div className="doc p-5">
            <h3 className="font-display text-[16px] font-semibold text-ink">Where it stands</h3>
            <ul className="mt-3 space-y-1.5 text-[13px] text-inksoft">
              <li>• <strong className="text-ink">Done:</strong> all 4 MVP journeys, PolicyGate, SHA-256 ledger, Piper/Sarvam/ElevenLabs/Gemini voice, FastEmbed ColBERT KB, Control Room &amp; Call Counter.</li>
              <li>• <strong className="text-ink">Needs the bank:</strong> live CBS APIs, staff SSO, and Mumbai SIP trunking in production.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Benchmark KPIs & Limits */}
      <section className="space-y-6">
        <SectionLabel>aura-bench &amp; honest limits</SectionLabel>
        <div className="grid grid-cols-2 gap-px bg-line border border-line rounded-[4px] overflow-hidden sm:grid-cols-4">
          {[
            { v: "36/36", l: "scripted journeys pass, 0 control violations" },
            { v: "87.5%", l: "held-out unseen phrasing with hybrid fallback" },
            { v: "60/60", l: "8 kHz phone audio clips in 8 languages" },
            { v: "34", l: "unified FastAPI routes + offline Piper TTS" },
          ].map((m) => (
            <div key={m.v} className="bg-card p-5">
              <div className="tnum font-display text-[28px] font-semibold text-ink">{m.v}</div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-inksoft">{m.l}</p>
            </div>
          ))}
        </div>

        <CallProofSection />

        <div className="doc overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper2/70 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-held" aria-hidden="true" />
              <span className="label-caps text-ink">Operating scope &amp; known boundaries</span>
            </div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-inksoft">
              transparent by design · built-in mitigations
            </span>
          </div>
          <div className="grid gap-px bg-line md:grid-cols-3">
            {[
              {
                tag: "CORE BANKING",
                badge: "SIMULATED_CBS",
                kind: "held" as const,
                title: "Synthetic bank sandbox",
                scope:
                  "Balances, FDs, loans, and card controls run against 100 synthetic AU Bank customers until private AU data is mounted.",
                mitigation:
                  "Swap AU's workbook via importer.py or connect live CBS REST APIs with zero changes to PolicyGate.",
              },
              {
                tag: "MULTILINGUAL",
                badge: "NATIVE QA NEXT",
                kind: "ink" as const,
                title: "12-language regional polish",
                scope:
                  "English, Hinglish, and Hindi are verified end to end; all 12 AU Bank languages are wired in UI, NLU, and translation.",
                mitigation:
                  "output_guard checks every number post-translation while native-speaker phrasing reviews complete.",
              },
              {
                tag: "ACOUSTIC ECHO",
                badge: "GUARD ACTIVE",
                kind: "cleared" as const,
                title: "Speaker bleed & mic barge-in",
                scope:
                  "Headphones provide the cleanest full-duplex interruptions; laptop speakers can bleed TTS audio back into the mic.",
                mitigation:
                  "Frontend AnalyserNode playback gate (ECHO_TAIL_MS = 450) + backend is_self_echo() drop self-playback.",
              },
            ].map((b) => (
              <div key={b.tag} className="flex flex-col justify-between bg-card p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-inksoft">
                      {b.tag}
                    </span>
                    <Stamp kind={b.kind} animate={false}>
                      {b.badge}
                    </Stamp>
                  </div>
                  <h3 className="mt-2 font-display text-[15.5px] font-semibold text-ink">{b.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-inksoft">{b.scope}</p>
                </div>
                <div className="mt-4 rounded-[4px] border border-line bg-paper2 px-3 py-2 text-[11.5px] leading-relaxed text-inksoft">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink">
                    Mitigation:{" "}
                  </span>
                  {b.mitigation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 border-t border-line pt-8">
        <InkButton variant="au" onClick={() => onEnter("agent")} arrow>
          Open Call Counter
        </InkButton>
        <GhostButton onClick={() => onEnter("merchant")} variant="ink">
          Open Control Room
        </GhostButton>
      </div>
    </div>
  );
}
