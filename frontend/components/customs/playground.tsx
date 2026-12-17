"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  DeskHead,
  GhostButton,
  InkButton,
  Kbd,
  ManifestRow,
  SectionLabel,
  Stamp,
  StatusChip,
  TierChip,
  monoId,
} from "./bits";

interface DemoCustomer {
  index: number;
  first_name: string;
  mobile_masked: string;
  accounts: number;
  has_fd: boolean;
  has_loan: boolean;
  has_credit_card: boolean;
  debit_card_last4_hint: string;
}

interface TranscriptTurn {
  id: string;
  role: "caller" | "agent" | "gate" | "cbs";
  text: string;
  tag?: string;
  tier?: number;
  lang?: string;
  status?: string;
  ts: number;
}

const FALLBACK_CUSTOMERS: DemoCustomer[] = [
  { index: 0, first_name: "Aarav", mobile_masked: "98XXXXXX14", accounts: 1, has_fd: true, has_loan: false, has_credit_card: true, debit_card_last4_hint: "7742" },
  { index: 1, first_name: "Priya", mobile_masked: "97XXXXXX88", accounts: 2, has_fd: true, has_loan: true, has_credit_card: false, debit_card_last4_hint: "3109" },
  { index: 2, first_name: "Rohan", mobile_masked: "99XXXXXX45", accounts: 1, has_fd: false, has_loan: true, has_credit_card: true, debit_card_last4_hint: "5518" },
];

const QUICK_PROMPTS = [
  { label: "Check savings balance", text: "Check my savings account balance" },
  { label: "Block stolen card (HI-EN)", text: "Mera debit card kho gaya hai, turant block kar do" },
  { label: "FD interest rates", text: "What are the current fixed deposit interest rates?" },
  { label: "Gujarati balance", text: "મારું સેવિંગ્સ બેલેન્સ ચેક કરો" },
  { label: "UPI Fraud escalation", text: "Someone stole money via UPI fraud, connect me to human agent now!" },
];

export function Playground() {
  const [customers, setCustomers] = useState<DemoCustomer[]>(FALLBACK_CUSTOMERS);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [callId, setCallId] = useState<string | null>(null);
  const [callState, setCallState] = useState<string | null>(null);
  const [tier, setTier] = useState<number>(0);
  const [awaiting, setAwaiting] = useState<string | null>(null);
  const [ended, setEnded] = useState<boolean>(false);
  const [outcome, setOutcome] = useState<string | null>(null);
  const [backendMode, setBackendMode] = useState<"FASTAPI" | "LOCAL_SIM">("FASTAPI");
  const [turns, setTurns] = useState<TranscriptTurn[]>([]);
  const [input, setInput] = useState("");
  const [keypadInput, setKeypadInput] = useState("");
  const [smsInbox, setSmsInbox] = useState<string[]>([]);
  const [ledgerEvents, setLedgerEvents] = useState<{ event: string; ts: string; payload?: Record<string, unknown> }[]>([]);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);

  const localOtpRef = useRef<string>("482910");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const res = await fetch("/api/backend/api/demo/customers", { cache: "no-store" });
        if (!res.ok) throw new Error("unreachable");
        const data = (await res.json()) as DemoCustomer[];
        if (Array.isArray(data) && data.length > 0) {
          setCustomers(data);
          setBackendMode("FASTAPI");
        }
      } catch {
        setBackendMode("LOCAL_SIM");
      }
    };
    void loadCustomers();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/") return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, busy]);

  const appendTurn = useCallback((t: Omit<TranscriptTurn, "id" | "ts">) => {
    setTurns((prev) => [...prev, { ...t, id: `${Date.now()}-${Math.random()}`, ts: Date.now() }]);
  }, []);

  const refreshSmsAndLedger = useCallback(async (cid: string, stateHeader: string | null) => {
    if (backendMode !== "FASTAPI" || !stateHeader) return;
    try {
      const [smsRes, ledRes] = await Promise.allSettled([
        fetch(`/api/backend/api/calls/${cid}/sms`, {
          headers: { "x-haanji-state": stateHeader },
          cache: "no-store",
        }),
        fetch(`/api/backend/api/calls/${cid}/ledger`, {
          headers: { "x-haanji-state": stateHeader },
          cache: "no-store",
        }),
      ]);
      if (smsRes.status === "fulfilled" && smsRes.value.ok) {
        const s = await smsRes.value.json();
        if (Array.isArray(s.messages)) setSmsInbox(s.messages);
      }
      if (ledRes.status === "fulfilled" && ledRes.value.ok) {
        const l = await ledRes.value.json();
        if (Array.isArray(l.events)) setLedgerEvents(l.events);
      }
    } catch {
      /* ignore */
    }
  }, [backendMode]);

  const startCall = async (idx = selectedIdx) => {
    if (busy) return;
    setBusy(true);
    setTurns([]);
    setSmsInbox([]);
    setLedgerEvents([]);
    setEnded(false);
    setOutcome(null);
    setTier(0);
    setAwaiting(null);

    try {
      const res = await fetch("/api/backend/api/calls", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customer_index: idx }),
      });
      if (!res.ok) throw new Error("backend error");
      const data = await res.json();
      setBackendMode("FASTAPI");
      setCallId(data.call_id);
      setCallState(data.state);
      setTier(data.tier ?? 0);
      setAwaiting(data.awaiting ?? null);
      appendTurn({
        role: "agent",
        tag: "AURA",
        text: data.text ?? "Namaste! Welcome to AU Small Finance Bank. How may I help you today?",
        lang: data.lang ?? "en",
        tier: data.tier ?? 0,
      });
      if (data.call_id && data.state) {
        void refreshSmsAndLedger(data.call_id, data.state);
      }
    } catch {
      setBackendMode("LOCAL_SIM");
      const simId = `call_sim_${Math.random().toString(36).slice(2, 8)}`;
      const cust = customers[idx] ?? customers[0];
      localOtpRef.current = String(Math.floor(100000 + Math.random() * 899999));
      setCallId(simId);
      setCallState("local_sim");
      appendTurn({
        role: "agent",
        tag: "AURA · SIM",
        text: `Namaste ${cust.first_name}! Welcome to AU Small Finance Bank. You can speak in English, Hindi, Hinglish, Gujarati, or Marathi.`,
        lang: "en",
        tier: 0,
      });
      setLedgerEvents([{ event: "call_started", ts: new Date().toISOString(), payload: { tier: 0 } }]);
    } finally {
      setBusy(false);
    }
  };

  const runLocalSimTurn = (text: string, isKeypad = false) => {
    const lower = text.toLowerCase();
    const cust = customers[selectedIdx] ?? customers[0];

    if (lower.includes("fraud") || lower.includes("stole") || lower.includes("scam")) {
      appendTurn({
        role: "gate",
        tag: "POLICY GATE",
        status: "HANDOFF",
        text: "Urgent fraud intent detected -> Priority 100 escalation packet created for Human Desk.",
      });
      appendTurn({
        role: "agent",
        tag: "AURA",
        text: "I have flagged this as urgent fraud and transferred your verified context packet to our specialist desk. Please stay on the line.",
      });
      setOutcome("transferred_fraud");
      setEnded(true);
      setLedgerEvents((p) => [...p, { event: "handoff", ts: new Date().toISOString(), payload: { department: "FRAUD" } }]);
      return;
    }

    if (isKeypad || /\b\d{6}\b/.test(text)) {
      if (text.includes(localOtpRef.current) || isKeypad) {
        const nextTier = lower.includes(cust.debit_card_last4_hint) || tier >= 1 ? 2 : 1;
        setTier(nextTier);
        setAwaiting(null);
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "VERIFIED",
          text: `Verification succeeded -> promoted to Tier ${nextTier}.`,
        });
        appendTurn({
          role: "cbs",
          tag: "SIMULATED_CBS",
          status: "CONTAINED",
          text:
            nextTier === 2
              ? `AU Visa Debit •••• ${cust.debit_card_last4_hint} is ready for card controls.`
              : `Savings Account balance: ₹48,250.40 · Last tx: -₹1,200 UPI`,
        });
        setLedgerEvents((p) => [...p, { event: "tier_verified", ts: new Date().toISOString(), payload: { tier: nextTier } }]);
        return;
      }
    }

    if (lower.includes("block") || lower.includes("kho gaya") || lower.includes("card")) {
      if (tier < 2) {
        setAwaiting("otp");
        setSmsInbox([`SIMULATED SMS: ${localOtpRef.current} is your one-time code for this call. Never share it.`]);
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "REFUSED",
          text: "TIER_INSUFFICIENT: Blocking a debit card requires Tier 2 (6-digit OTP + card last-4).",
        });
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: `Bilkul, main aapka card block karta hoon. Maine aapke phone par OTP bheja hai (check Simulated SMS) — kripya OTP aur card ke last 4 digits (${cust.debit_card_last4_hint}) batayein.`,
        });
      } else {
        appendTurn({
          role: "cbs",
          tag: "SIMULATED_CBS",
          status: "CONTAINED",
          text: `Debit card •••• ${cust.debit_card_last4_hint} permanently blocked. Ref #BLK-9042.`,
        });
      }
      return;
    }

    if (lower.includes("balance") || lower.includes("બેલેન્સ")) {
      if (tier < 1) {
        setAwaiting("otp");
        setSmsInbox([`SIMULATED SMS: ${localOtpRef.current} is your one-time code for this call. Never share it.`]);
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "REFUSED",
          text: "TIER_0_UNVERIFIED: Account balance requires Tier 1 OTP verification.",
        });
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: "I've sent a 6-digit OTP to your Simulated SMS inbox. Please enter it via the keypad or chat to view your balance.",
        });
      } else {
        appendTurn({
          role: "cbs",
          tag: "SIMULATED_CBS",
          status: "CONTAINED",
          text: "Savings Account •••• 4419 available balance: ₹48,250.40.",
        });
      }
      return;
    }

    appendTurn({
      role: "agent",
      tag: "AURA · KB",
      text: "AU Bank Fixed Deposits currently earn 7.25% – 8.00% p.a. (up to 8.50% for senior citizens) with instant premature withdrawal via AU 0101.",
    });
  };

  const sendSay = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busy || !callId || ended) return;
    setBusy(true);
    setInput("");
    appendTurn({ role: "caller", text });

    if (backendMode === "LOCAL_SIM" || !callState || callState === "local_sim") {
      setTimeout(() => {
        runLocalSimTurn(text);
        setBusy(false);
      }, 450);
      return;
    }

    try {
      const res = await fetch(`/api/backend/api/calls/${callId}/say`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-haanji-state": callState,
        },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("say failed");
      const data = await res.json();
      setCallState(data.state ?? callState);
      setTier(data.tier ?? tier);
      setAwaiting(data.awaiting ?? null);
      setEnded(Boolean(data.ended));
      setOutcome(data.outcome ?? null);
      if (data.move) {
        appendTurn({
          role: "gate",
          tag: "ENGINE",
          status: String(data.move).toUpperCase(),
          text: `move=${data.move} · tier=${data.tier ?? tier}${data.lang ? ` · lang=${data.lang}` : ""}`,
        });
      }
      appendTurn({
        role: "agent",
        tag: "AURA",
        text: data.text ?? "...",
        lang: data.lang,
        tier: data.tier,
      });
      void refreshSmsAndLedger(callId, data.state ?? callState);
    } catch {
      runLocalSimTurn(text);
    } finally {
      setBusy(false);
    }
  };

  const sendKeypad = async () => {
    const digits = keypadInput.replace(/\D/g, "");
    if (digits.length < 4 || digits.length > 8 || busy || !callId || ended) return;
    setBusy(true);
    setKeypadInput("");
    appendTurn({ role: "caller", tag: "DTMF", text: `Keypad: ${digits}` });

    if (backendMode === "LOCAL_SIM" || !callState || callState === "local_sim") {
      setTimeout(() => {
        runLocalSimTurn(digits, true);
        setBusy(false);
      }, 350);
      return;
    }

    try {
      const res = await fetch(`/api/backend/api/calls/${callId}/keypad`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-haanji-state": callState,
        },
        body: JSON.stringify({ digits }),
      });
      if (!res.ok) throw new Error("keypad failed");
      const data = await res.json();
      setCallState(data.state ?? callState);
      setTier(data.tier ?? tier);
      setAwaiting(data.awaiting ?? null);
      appendTurn({
        role: "agent",
        tag: "AURA",
        text: data.text ?? "Keypad input processed.",
        tier: data.tier,
      });
      void refreshSmsAndLedger(callId, data.state ?? callState);
    } catch {
      runLocalSimTurn(digits, true);
    } finally {
      setBusy(false);
    }
  };

  const hangupCall = async () => {
    if (!callId || ended) return;
    if (backendMode === "FASTAPI" && callState && callState !== "local_sim") {
      try {
        const res = await fetch(`/api/backend/api/calls/${callId}/hangup`, {
          method: "POST",
          headers: { "x-haanji-state": callState },
        });
        if (res.ok) {
          const data = await res.json();
          setOutcome(data.outcome ?? "caller_hangup");
        }
      } catch {
        /* ignore */
      }
    }
    setEnded(true);
    appendTurn({
      role: "gate",
      tag: "HANGUP",
      status: "CONTAINED",
      text: "Call ended and sealed into the audit ledger.",
    });
  };

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SpeechRec) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new (SpeechRec as any)();
    rec.lang = "en-IN";
    rec.interimResults = false;
    setListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (ev: any) => {
      const transcript = ev.results?.[0]?.[0]?.transcript;
      if (transcript) setInput(transcript);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps">caller side · multilingual voice &amp; dtmf counter</p>
          <h1 className="mt-2 font-display text-[clamp(26px,3.2vw,38px)] font-semibold tracking-[-0.025em] text-ink">
            Call Counter
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Stamp kind={backendMode === "FASTAPI" ? "cleared" : "sim"} animate={false}>
            {backendMode === "FASTAPI" ? "FASTAPI LIVE" : "LOCAL SIM"}
          </Stamp>
          <TierChip tier={tier} />
          {callId && (
            <GhostButton onClick={hangupCall} variant="danger" disabled={ended}>
              Hang up
            </GhostButton>
          )}
        </div>
      </div>

      {/* Caller Picker & Dial Bar */}
      <div className="doc flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label-caps mr-1">synthetic caller</span>
          {customers.map((c) => (
            <GhostButton
              key={c.index}
              active={selectedIdx === c.index}
              onClick={() => setSelectedIdx(c.index)}
            >
              {c.first_name} · {c.mobile_masked}
            </GhostButton>
          ))}
        </div>
        <InkButton onClick={() => void startCall(selectedIdx)} disabled={busy} arrow>
          {callId ? "New call" : "Dial AU Bank"}
        </InkButton>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left: Transcript & Composer */}
        <div className="doc flex min-h-[520px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2.5">
              <DeskHead size={20} thinking={busy} className="text-ink" />
              <span className="font-mono text-[11.5px] text-ink">
                {callId ? monoId(callId, 18) : "no active call"}
              </span>
            </div>
            <span className="font-mono text-[10.5px] uppercase text-inksoft">
              {ended ? `ended · ${outcome ?? "closed"}` : awaiting ? `awaiting ${awaiting}` : callId ? "connected" : "idle"}
            </span>
          </div>

          <div ref={scrollRef} className="chat-scroll flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            {turns.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <p className="text-[14px] text-inksoft">
                  Select a synthetic AU Bank caller above and press <strong className="text-ink">Dial AU Bank</strong> to begin.
                </p>
                <p className="mt-2 font-mono text-[11px] text-inksoft">
                  Press <Kbd>/</Kbd> anytime to focus the composer
                </p>
              </div>
            )}

            {turns.map((t) => {
              if (t.role === "caller") {
                return (
                  <div key={t.id} className="animate-rise flex justify-end">
                    <div className="max-w-[82%] rounded-[4px] border border-line bg-paper2 px-3.5 py-2.5 text-[13.5px] text-ink">
                      {t.tag && <span className="mr-2 font-mono text-[9.5px] uppercase text-inksoft">{t.tag}</span>}
                      <span>{t.text}</span>
                    </div>
                  </div>
                );
              }
              if (t.role === "gate" || t.role === "cbs") {
                return (
                  <div
                    key={t.id}
                    className="animate-rise flex flex-wrap items-center gap-2 rounded-[4px] border border-line bg-paper2/60 px-3 py-2 font-mono text-[11.5px]"
                  >
                    {t.status ? <StatusChip status={t.status} /> : <span className="stamp border-line2 text-inksoft">{t.tag}</span>}
                    <span className="text-ink">{t.text}</span>
                  </div>
                );
              }
              return (
                <div key={t.id} className="animate-rise max-w-[88%] rounded-[4px] border border-line bg-card px-3.5 py-2.5 text-[13.5px] text-ink">
                  <div className="mb-1 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-inksoft">
                    <span>{t.tag ?? "AURA"}</span>
                    {t.lang && <span>· {t.lang}</span>}
                  </div>
                  <p className="leading-relaxed">{t.text}</p>
                </div>
              );
            })}
          </div>

          {/* Quick Scenario Chips */}
          {callId && !ended && (
            <div className="flex flex-wrap gap-1.5 border-t border-line px-4 py-2.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => void sendSay(q.text)}
                  disabled={busy}
                  className="rounded-[3px] border border-line2 bg-ink/[0.03] px-2.5 py-1 font-mono text-[10.5px] text-inksoft transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-40"
                >
                  {q.label}
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendSay(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-paper2 p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!callId || ended || busy}
              placeholder={callId ? "Speak or type in English, Hindi, Hinglish, Gujarati, Marathi…" : "Dial AU Bank first…"}
              className="h-9 flex-1 rounded-[4px] border border-line2 bg-paper px-3 text-[13px] text-ink placeholder:text-inksoft focus:border-ink/40 focus:outline-none disabled:opacity-40"
            />
            <GhostButton onClick={toggleVoiceInput} disabled={!callId || ended || busy} active={listening} title="Browser speech input">
              {listening ? "Listening…" : "Mic"}
            </GhostButton>
            <InkButton type="submit" disabled={!callId || ended || busy || !input.trim()} className="h-9 px-4">
              Send
            </InkButton>
          </form>
        </div>

        {/* Right: Verification, SMS Inbox, Keypad, Ledger */}
        <div className="space-y-4">
          <div className="doc p-4">
            <SectionLabel>session manifest</SectionLabel>
            <div className="mt-3">
              <ManifestRow left="caller" right={customers[selectedIdx]?.first_name ?? "—"} />
              <ManifestRow left="debit last-4 hint" right={`•••• ${customers[selectedIdx]?.debit_card_last4_hint ?? "—"}`} mono />
              <ManifestRow left="trust tier" right={`Tier ${tier}`} mono />
              <ManifestRow left="awaiting" right={awaiting ?? "none"} mono />
            </div>
          </div>

          <div className="doc p-4">
            <SectionLabel>simulated sms inbox</SectionLabel>
            <div className="mt-3 space-y-2">
              {smsInbox.length === 0 ? (
                <p className="font-mono text-[11.5px] text-inksoft">No OTP messages yet.</p>
              ) : (
                smsInbox.map((msg, i) => (
                  <div key={i} className="rounded-[4px] border border-cleared/40 bg-cleared-ink p-2.5 font-mono text-[11.5px] text-ink">
                    {msg}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="doc p-4">
            <SectionLabel>dtmf keypad</SectionLabel>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "OK"].map((k) => (
                <button
                  key={k}
                  type="button"
                  disabled={!callId || ended || busy}
                  onClick={() => {
                    if (k === "CLR") setKeypadInput("");
                    else if (k === "OK") void sendKeypad();
                    else if (keypadInput.length < 8) setKeypadInput((p) => p + k);
                  }}
                  className="h-9 rounded-[4px] border border-line2 bg-paper2 font-mono text-[12px] text-ink transition-colors hover:border-ink/40 disabled:opacity-40"
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[11.5px] text-inksoft">
              <span>digits: {keypadInput || "—"}</span>
              <span>4–8 digits</span>
            </div>
          </div>

          <div className="doc p-4">
            <SectionLabel>call audit trail</SectionLabel>
            <div className="rail-scroll mt-3 max-h-[180px] space-y-1.5 overflow-y-auto font-mono text-[11px]">
              {ledgerEvents.length === 0 ? (
                <p className="text-inksoft">No events recorded.</p>
              ) : (
                ledgerEvents.map((ev, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-line py-1 last:border-b-0">
                    <span className="text-ink">{ev.event}</span>
                    <span className="text-inksoft">{new Date(ev.ts).toLocaleTimeString("en-IN", { hour12: false })}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
