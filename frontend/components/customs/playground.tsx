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
import {
  GeminiLiveClient,
  LOCALE_BY_LANG,
  ServerVoiceClient,
  StreamVoiceClient,
  StreetNoiseSimulator,
  fetchVoiceStatus,
  playBase64Audio,
  playServerTts,
  setBrowserAmbient,
  unlockMobileAudio,
  type VoiceStatus,
} from "@/lib/voice-client";
import { VoiceWaveform } from "./voice-waveform";

interface DemoCustomer {
  index: number;
  first_name: string;
  mobile_masked: string;
  accounts: number;
  has_fd: boolean;
  has_loan: boolean;
  has_credit_card: boolean;
  debit_card_last4_hint: string;
  refs?: string[];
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
  { index: 0, first_name: "Rahul", mobile_masked: "91XXXXXX98", accounts: 1, has_fd: false, has_loan: true, has_credit_card: false, debit_card_last4_hint: "5568", refs: ["Platinum account ··0753", "Debit card ··5568"] },
  { index: 1, first_name: "Divya", mobile_masked: "99XXXXXX20", accounts: 3, has_fd: true, has_loan: false, has_credit_card: true, debit_card_last4_hint: "1362", refs: ["Platinum account ··8766", "Bsbda account ··7787", "Value account ··6714", "Debit card ··1362"] },
  { index: 2, first_name: "Gaurav", mobile_masked: "90XXXXXX38", accounts: 3, has_fd: true, has_loan: false, has_credit_card: false, debit_card_last4_hint: "9482", refs: ["Vikaas account ··7647", "Royale account ··1756", "Platinum account ··4893", "Debit card ··9482"] },
  { index: 3, first_name: "Ramesh", mobile_masked: "93XXXXXX10", accounts: 1, has_fd: true, has_loan: true, has_credit_card: true, debit_card_last4_hint: "8864", refs: ["Digital account ··3228", "Debit card ··8864"] },
  { index: 4, first_name: "Anjali", mobile_masked: "92XXXXXX60", accounts: 2, has_fd: false, has_loan: false, has_credit_card: true, debit_card_last4_hint: "2630", refs: ["Bsbda account ··6882", "Digital account ··2448", "Debit card ··2630"] },
  { index: 5, first_name: "Neha", mobile_masked: "97XXXXXX55", accounts: 1, has_fd: true, has_loan: false, has_credit_card: false, debit_card_last4_hint: "2814", refs: ["Platinum account ··4284", "Debit card ··2814"] },
  { index: 6, first_name: "Sunita", mobile_masked: "99XXXXXX31", accounts: 2, has_fd: true, has_loan: true, has_credit_card: true, debit_card_last4_hint: "8837", refs: ["Digital account ··1253", "Royale account ··1046", "Debit card ··8837"] },
  { index: 7, first_name: "Kavita", mobile_masked: "97XXXXXX98", accounts: 1, has_fd: true, has_loan: false, has_credit_card: false, debit_card_last4_hint: "0226", refs: ["Platinum account ··8527", "Debit card ··0226"] },
  { index: 8, first_name: "Sneha", mobile_masked: "96XXXXXX52", accounts: 1, has_fd: false, has_loan: false, has_credit_card: true, debit_card_last4_hint: "1236", refs: ["Value account ··1159", "Debit card ··1236"] },
  { index: 9, first_name: "Shalini", mobile_masked: "98XXXXXX90", accounts: 1, has_fd: true, has_loan: true, has_credit_card: true, debit_card_last4_hint: "4001", refs: ["Value account ··1612", "Debit card ··4001"] },
  { index: 10, first_name: "Kavita", mobile_masked: "99XXXXXX39", accounts: 1, has_fd: true, has_loan: false, has_credit_card: true, debit_card_last4_hint: "0381", refs: ["Vikaas account ··4514", "Debit card ··0381"] },
  { index: 11, first_name: "Harish", mobile_masked: "91XXXXXX17", accounts: 2, has_fd: true, has_loan: false, has_credit_card: false, debit_card_last4_hint: "1904", refs: ["Vikaas account ··1298", "Royale account ··7695", "Debit card ··1904"] },
  { index: 12, first_name: "Rekha", mobile_masked: "94XXXXXX52", accounts: 1, has_fd: true, has_loan: true, has_credit_card: false, debit_card_last4_hint: "4886", refs: ["Platinum account ··5863", "Debit card ··4886"] },
  { index: 13, first_name: "Kavita", mobile_masked: "99XXXXXX06", accounts: 1, has_fd: false, has_loan: true, has_credit_card: true, debit_card_last4_hint: "8350", refs: ["Value account ··7967", "Debit card ··8350"] },
  { index: 14, first_name: "Rekha", mobile_masked: "92XXXXXX70", accounts: 1, has_fd: true, has_loan: true, has_credit_card: false, debit_card_last4_hint: "4461", refs: ["Digital account ··5202", "Debit card ··4461"] },
  { index: 15, first_name: "Shalini", mobile_masked: "98XXXXXX03", accounts: 2, has_fd: true, has_loan: true, has_credit_card: true, debit_card_last4_hint: "0156", refs: ["Digital account ··7959", "Royale account ··9048", "Debit card ··0156"] },
  { index: 16, first_name: "Shalini", mobile_masked: "94XXXXXX89", accounts: 1, has_fd: true, has_loan: false, has_credit_card: true, debit_card_last4_hint: "3541", refs: ["Digital account ··5914", "Debit card ··3541"] },
  { index: 17, first_name: "Ramesh", mobile_masked: "90XXXXXX34", accounts: 1, has_fd: false, has_loan: false, has_credit_card: false, debit_card_last4_hint: "3051", refs: ["Royale account ··3380", "Debit card ··3051"] },
  { index: 18, first_name: "Manoj", mobile_masked: "96XXXXXX90", accounts: 1, has_fd: false, has_loan: true, has_credit_card: true, debit_card_last4_hint: "7526", refs: ["Royale account ··7010", "Debit card ··7526"] },
  { index: 19, first_name: "Sneha", mobile_masked: "92XXXXXX70", accounts: 3, has_fd: false, has_loan: true, has_credit_card: true, debit_card_last4_hint: "8010", refs: ["Royale account ··1410", "Digital account ··2947", "Bsbda account ··9568", "Debit card ··8010"] },
];

const LANG_PILLS: { code: string; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "hinglish", label: "Hinglish" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "mr", label: "मराठी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "bn", label: "বাংলা" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
  { code: "as", label: "অসমীয়া" },
  { code: "or", label: "ଓଡ଼ିଆ" },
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
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>({
    server_voice: false,
    streaming: false,
    fallback: "browser Web Speech API",
  });
  const [liveVoiceOn, setLiveVoiceOn] = useState(false);
  const [geminiLiveOn, setGeminiLiveOn] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(true);
  const [noiseOn, setNoiseOn] = useState(false);
  const [ambientPreset, setAmbientPreset] = useState<"none" | "office" | "call_center">("none");
  const [activeLang, setActiveLang] = useState("en");
  const [voiceMode, setVoiceMode] = useState<"auto" | "browser" | "sarvam" | "stream">("auto");
  const [dtmfFallback, setDtmfFallback] = useState(false);
  const [failedVerifyCount, setFailedVerifyCount] = useState(0);
  const [silenceStage, setSilenceStage] = useState<0 | 1 | 2>(0);

  const localOtpRef = useRef<string>("482910");
  const simActionRef = useRef<"balance" | "block_card" | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const serverVoiceRef = useRef<ServerVoiceClient | null>(null);
  const streamVoiceRef = useRef<StreamVoiceClient | null>(null);
  const geminiLiveRef = useRef<GeminiLiveClient | null>(null);
  const noiseSimRef = useRef<StreetNoiseSimulator | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const liveVoiceRef = useRef<boolean>(false);
  const pendingLangRef = useRef<{ lang: string; count: number }>({ lang: "en", count: 0 });

  useEffect(() => {
    liveVoiceRef.current = liveVoiceOn;
  }, [liveVoiceOn]);

  useEffect(() => {
    void fetchVoiceStatus().then(setVoiceStatus);
    return () => {
      serverVoiceRef.current?.stop();
      streamVoiceRef.current?.stop();
      geminiLiveRef.current?.stop();
      noiseSimRef.current?.stop();
      setBrowserAmbient("none");
    };
  }, []);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const res = await fetch("/api/backend/api/demo/customers?limit=20", { cache: "no-store" });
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
    if (!t.tag?.startsWith("WATCHDOG")) {
      lastActivityRef.current = Date.now();
      setSilenceStage(0);
    }
    setTurns((prev) => [...prev, { ...t, id: `${Date.now()}-${Math.random()}`, ts: Date.now() }]);
  }, []);

  const updateLangHysteresis = useCallback((detected?: string) => {
    if (!detected || detected === activeLang) {
      pendingLangRef.current = { lang: activeLang, count: 0 };
      return;
    }
    if (pendingLangRef.current.lang === detected) {
      const nextCount = pendingLangRef.current.count + 1;
      if (nextCount >= 2) {
        setActiveLang(detected);
        pendingLangRef.current = { lang: detected, count: 0 };
      } else {
        pendingLangRef.current = { lang: detected, count: nextCount };
      }
    } else {
      pendingLangRef.current = { lang: detected, count: 1 };
    }
  }, [activeLang]);

  /* Tiered silence watchdog: generous 45s / 90s / 180s when typing, fast 6s / 14s / 22s when live mic is streaming */
  useEffect(() => {
    if (!callId || ended) return;
    const iv = setInterval(() => {
      if (busy) return;
      const streaming = liveVoiceRef.current;
      const t1 = streaming ? 6 : 45;
      const t2 = streaming ? 14 : 90;
      const t3 = streaming ? 22 : 180;
      const idleSec = (Date.now() - lastActivityRef.current) / 1000;
      if (idleSec >= t3) {
        setEnded(true);
        setOutcome("silence_timeout");
        appendTurn({
          role: "gate",
          tag: `WATCHDOG · ${t3}S`,
          status: "REFUSED",
          text: `Call closed after ${t3}s of caller silence.`,
        });
      } else if (idleSec >= t2 && silenceStage < 2) {
        setSilenceStage(2);
        appendTurn({
          role: "agent",
          tag: `WATCHDOG · ${t2}S`,
          text: "Still waiting — feel free to speak, type, or tap a quick prompt.",
        });
      } else if (idleSec >= t1 && silenceStage < 1) {
        setSilenceStage(1);
        appendTurn({
          role: "agent",
          tag: `WATCHDOG · ${t1}S`,
          text: "Are you still there? Feel free to speak, type, or tap a quick prompt.",
        });
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [callId, ended, busy, silenceStage, appendTurn]);

  const toggleNoise = () => {
    if (noiseOn) {
      noiseSimRef.current?.stop();
      setNoiseOn(false);
    } else {
      if (!noiseSimRef.current) noiseSimRef.current = new StreetNoiseSimulator();
      noiseSimRef.current.start();
      setNoiseOn(true);
    }
  };

  const refreshSmsAndLedger = useCallback(async (cid: string, stateHeader: string | null) => {
    if (backendMode !== "FASTAPI" || !stateHeader) return;
    try {
      const [smsRes, ledRes] = await Promise.allSettled([
        fetch(`/api/backend/api/calls/${cid}/sms`, {
          headers: { "x-aura-state": stateHeader },
          cache: "no-store",
        }),
        fetch(`/api/backend/api/calls/${cid}/ledger`, {
          headers: { "x-aura-state": stateHeader },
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

  const startCall = async (idx = selectedIdx, skipGreeting = false): Promise<{ cid: string; st: string } | null> => {
    if (busy && !skipGreeting) return null;
    unlockMobileAudio();
    if (!skipGreeting) setBusy(true);
    setTurns([]);
    setSmsInbox([]);
    setLedgerEvents([]);
    setEnded(false);
    setOutcome(null);
    setTier(0);
    setAwaiting(null);
    setDtmfFallback(false);
    setFailedVerifyCount(0);
    simActionRef.current = null;
    setActiveLang("en");
    lastActivityRef.current = Date.now();

    try {
      const res = await fetch("/api/backend/api/calls", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customer_index: idx, lang: activeLang }),
      });
      if (!res.ok) throw new Error("backend error");
      const data = await res.json();
      setBackendMode("FASTAPI");
      setCallId(data.call_id);
      setCallState(data.state);
      setTier(data.tier ?? 0);
      setAwaiting(data.awaiting ?? null);
      const replyText = data.text ?? "Namaste! Welcome to AU Small Finance Bank. How may I help you today?";
      if (!skipGreeting) {
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: replyText,
          lang: data.lang ?? "en",
          tier: data.tier ?? 0,
        });
        if (speakReplies) {
          void playServerTts(replyText, data.lang ?? "hinglish", undefined, ambientPreset);
        }
      }
      if (data.call_id && data.state) {
        void refreshSmsAndLedger(data.call_id, data.state);
      }
      return { cid: data.call_id, st: data.state };
    } catch {
      setBackendMode("LOCAL_SIM");
      const simId = `call_sim_${Math.random().toString(36).slice(2, 8)}`;
      const cust = customers[idx] ?? customers[0];
      localOtpRef.current = String(Math.floor(100000 + Math.random() * 899999));
      setCallId(simId);
      setCallState("local_sim");
      if (!skipGreeting) {
        appendTurn({
          role: "agent",
          tag: "AURA · SIM",
          text: `Namaste ${cust.first_name}! Welcome to AU Small Finance Bank. You can speak in English, Hindi, Hinglish, Gujarati, or Marathi.`,
          lang: "en",
          tier: 0,
        });
      }
      setLedgerEvents([{ event: "call_started", ts: new Date().toISOString(), payload: { tier: 0 } }]);
      return { cid: simId, st: "local_sim" };
    } finally {
      if (!skipGreeting) setBusy(false);
    }
  };

  const runLocalSimTurn = (text: string, isKeypad = false) => {
    const lower = text.toLowerCase();
    const cust = customers.find((c) => c.index === selectedIdx) ?? customers[selectedIdx] ?? customers[0];
    const validLast4 = Array.from(
      new Set([
        cust.debit_card_last4_hint,
        ...(cust.refs ?? []).map((r) => r.split("··")[1]?.trim()).filter(Boolean),
      ])
    ) as string[];
    const primaryAcctLast4 = validLast4[0] ?? cust.debit_card_last4_hint;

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

    const fourDigits = text.match(/\b(\d{4})\b/)?.[1];
    if (awaiting === "auth" || (fourDigits && tier === 0)) {
      if (fourDigits && validLast4.includes(fourDigits)) {
        setTier(1);
        setLedgerEvents((p) => [...p, { event: "tier_verified", ts: new Date().toISOString(), payload: { tier: 1 } }]);
        if (simActionRef.current === "block_card") {
          setAwaiting("otp");
          setSmsInbox([`SIMULATED SMS: ${localOtpRef.current} is your one-time code for this call. Never share it.`]);
          appendTurn({
            role: "gate",
            tag: "POLICY GATE",
            status: "ALLOW",
            text: `Tier 1 verified (digits ··${fourDigits}) -> OTP dispatched for Tier 2 card action.`,
          });
          appendTurn({
            role: "agent",
            tag: "AURA",
            text: `Thank you ${cust.first_name}, you're verified. I've sent a 6-digit OTP to your Simulated SMS Inbox — please enter it on the DTMF keypad.`,
          });
        } else {
          setAwaiting(null);
          appendTurn({
            role: "gate",
            tag: "POLICY GATE",
            status: "VERIFIED",
            text: `Tier 1 verified (digits ··${fourDigits}) -> Balance read permitted.`,
          });
          appendTurn({
            role: "cbs",
            tag: "SIMULATED_CBS",
            status: "CONTAINED",
            text: `Savings Account •••• ${primaryAcctLast4} available balance: ₹48,250.40.`,
          });
          appendTurn({
            role: "agent",
            tag: "AURA",
            text: `Thank you ${cust.first_name}. Your savings account ending ${primaryAcctLast4} has an available balance of ₹48,250.40.`,
          });
        }
        return;
      }
      if (fourDigits || awaiting === "auth") {
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "DENY",
          text: `Digits did not match ${cust.first_name}'s registered account/debit hints (${validLast4.join(" / ")}).`,
        });
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: `Those digits don't match our records for ${cust.first_name}. Please enter any valid last-4 shown above (${validLast4.join(" or ")}).`,
        });
        return;
      }
    }

    if ((isKeypad && awaiting === "otp") || /\b\d{6}\b/.test(text)) {
      if (text.includes(localOtpRef.current)) {
        setTier(2);
        setAwaiting(null);
        simActionRef.current = null;
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "VERIFIED",
          text: "Verification succeeded -> promoted to Tier 2.",
        });
        appendTurn({
          role: "cbs",
          tag: "SIMULATED_CBS",
          status: "CONTAINED",
          text: `Debit card •••• ${cust.debit_card_last4_hint} permanently blocked. Ref #BLK-9042.`,
        });
        setLedgerEvents((p) => [...p, { event: "tier_verified", ts: new Date().toISOString(), payload: { tier: 2 } }]);
        return;
      }
    }

    if (lower.includes("block") || lower.includes("kho gaya") || lower.includes("card")) {
      simActionRef.current = "block_card";
      if (tier < 1) {
        setAwaiting("auth");
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "NEEDS_AUTH",
          text: "TIER_1_REQUIRED: Enter account or debit card last 4 digits first.",
        });
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: `Sure ${cust.first_name}. To protect your account, please say or enter the last 4 digits of your debit card or savings account (${validLast4.join(" / ")}).`,
        });
      } else if (tier < 2) {
        setAwaiting("otp");
        setSmsInbox([`SIMULATED SMS: ${localOtpRef.current} is your one-time code for this call. Never share it.`]);
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "REFUSED",
          text: "TIER_INSUFFICIENT: Blocking a debit card requires Tier 2 (6-digit OTP on DTMF keypad).",
        });
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: "I've sent a 6-digit OTP to your Simulated SMS Inbox. Please enter it on the DTMF keypad.",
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
      simActionRef.current = "balance";
      if (tier < 1) {
        setAwaiting("auth");
        appendTurn({
          role: "gate",
          tag: "POLICY GATE",
          status: "NEEDS_AUTH",
          text: "TIER_0_UNVERIFIED: Account balance requires Tier 1 last-4 verification.",
        });
        appendTurn({
          role: "agent",
          tag: "AURA",
          text: `Sure ${cust.first_name}. Please tell me or enter the last 4 digits of your debit card or savings account (${validLast4.join(" / ")}).`,
        });
      } else {
        appendTurn({
          role: "cbs",
          tag: "SIMULATED_CBS",
          status: "CONTAINED",
          text: `Savings Account •••• ${primaryAcctLast4} available balance: ₹48,250.40.`,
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
    if (!text || busy || ended) return;
    unlockMobileAudio();
    setBusy(true);
    setInput("");

    let activeCallId = callId;
    let activeCallState = callState;
    if (!activeCallId) {
      const started = await startCall(selectedIdx, true);
      if (!started) {
        setBusy(false);
        return;
      }
      activeCallId = started.cid;
      activeCallState = started.st;
    }

    appendTurn({ role: "caller", text });

    if (activeCallState === "local_sim" || !activeCallState) {
      setTimeout(() => {
        runLocalSimTurn(text);
        setBusy(false);
      }, 450);
      return;
    }

    let fillerTimer: ReturnType<typeof setTimeout> | null = null;
    if (activeCallState !== "local_sim") {
      fillerTimer = setTimeout(async () => {
        try {
          const fRes = await fetch(`/api/backend/api/calls/${activeCallId}/filler`, {
            headers: { "x-aura-state": activeCallState! },
          });
          if (fRes.ok) {
            const fData = await fRes.json();
            if (fData.text && speakReplies) {
              void playServerTts(fData.text, fData.lang ?? activeLang);
              void fetch(`/api/backend/api/calls/${activeCallId}/metrics`, {
                method: "POST",
                headers: { "content-type": "application/json", "x-aura-state": activeCallState! },
                body: JSON.stringify({ name: "filler_played", value: 1 }),
              });
            }
          }
        } catch {
          /* ignore */
        }
      }, 650);
    }

    try {
      let res = await fetch(`/api/backend/api/calls/${activeCallId}/say`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-aura-state": activeCallState,
        },
        body: JSON.stringify({ text, lang: activeLang }),
      });
      if (res.status === 409 || res.status === 404) {
        const restarted = await startCall(selectedIdx, true);
        if (restarted && restarted.st !== "local_sim") {
          activeCallId = restarted.cid;
          activeCallState = restarted.st;
          res = await fetch(`/api/backend/api/calls/${activeCallId}/say`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-aura-state": activeCallState,
            },
            body: JSON.stringify({ text, lang: activeLang }),
          });
        }
      }
      if (fillerTimer) clearTimeout(fillerTimer);
      if (!res.ok) throw new Error("say failed");
      const data = await res.json();
      setCallState(data.state ?? callState);
      setTier(data.tier ?? tier);
      setAwaiting(data.awaiting ?? null);
      setEnded(Boolean(data.ended));
      setOutcome(data.outcome ?? null);
      updateLangHysteresis(data.lang);
      if (data.awaiting && awaiting === data.awaiting) {
        const nextFails = failedVerifyCount + 1;
        setFailedVerifyCount(nextFails);
        if (nextFails >= 2) setDtmfFallback(true);
      } else {
        setFailedVerifyCount(0);
        setDtmfFallback(false);
      }
      if (data.move) {
        appendTurn({
          role: "gate",
          tag: "ENGINE",
          status: String(data.move).toUpperCase(),
          text: `move=${data.move} · tier=${data.tier ?? tier}${data.lang ? ` · lang=${data.lang}` : ""}`,
        });
      }
      const replyText = data.text ?? "...";
      appendTurn({
        role: "agent",
        tag: "AURA",
        text: replyText,
        lang: data.lang,
        tier: data.tier,
      });
      if (speakReplies) {
        void playServerTts(replyText, data.lang ?? "hinglish", undefined, ambientPreset);
      }
      void refreshSmsAndLedger(activeCallId, data.state ?? activeCallState);
    } catch {
      if (fillerTimer) clearTimeout(fillerTimer);
      runLocalSimTurn(text);
    } finally {
      setBusy(false);
    }
  };

  const sendKeypad = async () => {
    const digits = keypadInput.replace(/\D/g, "");
    if (digits.length < 1 || digits.length > 8 || busy || !callId || ended) return;
    unlockMobileAudio();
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
      let res = await fetch(`/api/backend/api/calls/${callId}/keypad`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-aura-state": callState,
        },
        body: JSON.stringify({ digits }),
      });
      if (res.status === 409 || res.status === 404) {
        const restarted = await startCall(selectedIdx, true);
        if (restarted && restarted.st !== "local_sim") {
          res = await fetch(`/api/backend/api/calls/${restarted.cid}/keypad`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-aura-state": restarted.st,
            },
            body: JSON.stringify({ digits }),
          });
        }
      }
      if (!res.ok) throw new Error("keypad failed");
      const data = await res.json();
      setCallState(data.state ?? callState);
      setTier(data.tier ?? tier);
      setAwaiting(data.awaiting ?? null);
      setEnded(Boolean(data.ended));
      setOutcome(data.outcome ?? null);
      const replyText = data.text ?? "Keypad input processed.";
      appendTurn({
        role: "agent",
        tag: "AURA",
        text: replyText,
        lang: data.lang ?? activeLang,
        tier: data.tier,
      });
      if (speakReplies) {
        void playServerTts(replyText, data.lang ?? activeLang, undefined, ambientPreset);
      }
      void refreshSmsAndLedger(data.call_id ?? callId, data.state ?? callState);
    } catch {
      runLocalSimTurn(digits, true);
    } finally {
      setBusy(false);
    }
  };

  const handleLanguageSelect = async (langCode: string) => {
    unlockMobileAudio();
    setActiveLang(langCode);
    if (!callId || ended) return;
    if (backendMode === "LOCAL_SIM" || !callState || callState === "local_sim") {
      appendTurn({
        role: "gate",
        tag: "LANGUAGE",
        status: "ALLOW",
        text: `Switched conversation language to ${langCode.toUpperCase()}.`,
      });
      return;
    }
    try {
      const res = await fetch(`/api/backend/api/calls/${callId}/language`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-aura-state": callState,
        },
        body: JSON.stringify({ language: langCode }),
      });
      if (res.ok) {
        const data = await res.json();
        setCallState(data.state ?? callState);
        if (data.text) {
          appendTurn({
            role: "agent",
            tag: "AURA",
            text: data.text,
            lang: data.lang ?? langCode,
            tier: data.tier ?? tier,
          });
          if (speakReplies) {
            void playServerTts(data.text, data.lang ?? langCode, undefined, ambientPreset);
          }
        }
      }
    } catch {
      /* ignore */
    }
  };

  const hangupCall = async () => {
    if (!callId || ended) return;
    serverVoiceRef.current?.stop();
    streamVoiceRef.current?.stop();
    geminiLiveRef.current?.stop();
    setLiveVoiceOn(false);
    setGeminiLiveOn(false);
    if (backendMode === "FASTAPI" && callState && callState !== "local_sim") {
      try {
        const res = await fetch(`/api/backend/api/calls/${callId}/hangup`, {
          method: "POST",
          headers: { "x-aura-state": callState },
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

  const toggleLiveVoice = async () => {
    if (!callId || ended) return;
    unlockMobileAudio();
    if (liveVoiceOn) {
      serverVoiceRef.current?.stop();
      streamVoiceRef.current?.stop();
      setLiveVoiceOn(false);
      return;
    }

    const tryStream =
      (voiceMode === "auto" || voiceMode === "stream") &&
      voiceStatus.streaming &&
      backendMode === "FASTAPI" &&
      callState &&
      callState !== "local_sim";

    if (tryStream) {
      try {
        const client = new StreamVoiceClient();
        streamVoiceRef.current = client;
        await client.start(callId, callState, {
          onEvent: (ev) => {
            if (ev.type === "transcript" && ev.text) {
              appendTurn({ role: "caller", tag: "STREAM STT", text: String(ev.text) });
            } else if (ev.type === "reply" && ev.text) {
              appendTurn({
                role: "agent",
                tag: "AURA · STREAM",
                text: String(ev.text),
                lang: ev.lang ? String(ev.lang) : undefined,
              });
            }
            if (typeof ev.tier === "number") setTier(ev.tier);
            if (ev.state) setCallState(String(ev.state));
          },
          onBargeIn: () => {
            appendTurn({ role: "gate", tag: "BARGE-IN", status: "ALLOW", text: "Caller interrupted — playback flushed" });
          },
          onClose: () => setLiveVoiceOn(false),
        });
        setLiveVoiceOn(true);
        return;
      } catch {
        /* fall through to ServerVoice VAD */
      }
    }

    const trySarvam =
      (voiceMode === "auto" || voiceMode === "sarvam") &&
      voiceStatus.server_voice &&
      backendMode === "FASTAPI" &&
      callState &&
      callState !== "local_sim";

    if (trySarvam) {
      try {
        const client = new ServerVoiceClient();
        serverVoiceRef.current = client;
        await client.start({
          onBargeIn: (stopMs) => {
            appendTurn({
              role: "gate",
              tag: "BARGE-IN",
              status: "ALLOW",
              text: `Playback stopped in ${stopMs}ms`,
            });
            void fetch(`/api/backend/api/calls/${callId}/metrics`, {
              method: "POST",
              headers: { "content-type": "application/json", "x-aura-state": callState },
              body: JSON.stringify({ name: "barge_in_stop_ms", value: stopMs }),
            });
          },
          onTurn: async (wav, meta) => {
            setBusy(true);
            try {
              const form = new FormData();
              form.append("audio", wav, "turn.wav");
              form.append("overlap", meta?.overlap ? "true" : "false");
              const res = await fetch(`/api/backend/api/calls/${callId}/speak`, {
                method: "POST",
                headers: { "x-aura-state": callState },
                body: form,
              });
              if (!res.ok) throw new Error("speak failed");
              const data = await res.json();
              if (data.echo) return;
              const heardText = data.heard || data.transcript;
              if (heardText) appendTurn({ role: "caller", tag: "VOICE", text: String(heardText) });
              if (data.text) appendTurn({ role: "agent", tag: "AURA · VOICE", text: data.text, lang: data.lang });
              if (typeof data.tier === "number") setTier(data.tier);
              if (data.state) setCallState(data.state);
              if (data.audio_b64) {
                await playBase64Audio(data.audio_b64, data.audio_codec || "wav");
              } else if (data.text && speakReplies) {
                await playServerTts(data.text, data.lang ?? activeLang, undefined, ambientPreset);
              }
              void refreshSmsAndLedger(callId, data.state ?? callState);
            } catch {
              serverVoiceRef.current?.stop();
              setLiveVoiceOn(false);
              toggleVoiceInput();
            } finally {
              setBusy(false);
            }
          },
        });
        setLiveVoiceOn(true);
        return;
      } catch {
        /* fall back to browser speech recognition */
      }
    }

    toggleVoiceInput();
  };

  const replayIntro = async () => {
    if (busy) return;
    unlockMobileAudio();
    setBusy(true);
    try {
      const res = await fetch("/api/backend/api/voice/intro", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ language: activeLang, ambient: ambientPreset }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.text) {
          appendTurn({
            role: "agent",
            tag: data.provider === "gemini" ? "AURA · GEMINI" : "AURA · INTRO",
            text: data.text,
            lang: activeLang,
          });
        }
        if (data.audio_b64) {
          await playBase64Audio(data.audio_b64, data.audio_codec || "wav");
        } else if (data.text && speakReplies) {
          await playServerTts(data.text, activeLang);
        }
        return;
      }
    } catch {
      /* fallback below */
    } finally {
      setBusy(false);
    }
    const fallbackText =
      "Namaste, welcome to AU Small Finance Bank! I'm AUra, your multilingual voice assistant.";
    appendTurn({ role: "agent", tag: "AURA · INTRO", text: fallbackText, lang: activeLang });
    if (speakReplies) void playServerTts(fallbackText, activeLang);
  };

  const toggleGeminiLive = async () => {
    if (geminiLiveOn) {
      geminiLiveRef.current?.stop();
      setGeminiLiveOn(false);
      return;
    }
    try {
      const client = new GeminiLiveClient();
      geminiLiveRef.current = client;
      await client.start({
        onReady: () => {
          setGeminiLiveOn(true);
          appendTurn({ role: "gate", tag: "GEMINI LIVE", status: "ALLOW", text: "Connected to Gemini Multimodal Live audio." });
        },
        onTranscript: (text) => appendTurn({ role: "agent", tag: "AURA · GEMINI", text, lang: activeLang }),
        onError: (err) => {
          setGeminiLiveOn(false);
          appendTurn({ role: "gate", tag: "GEMINI LIVE", status: "REFUSED", text: err });
        },
        onClose: () => setGeminiLiveOn(false),
      });
    } catch {
      setGeminiLiveOn(false);
      appendTurn({ role: "gate", tag: "GEMINI LIVE", status: "REFUSED", text: "Gemini Live unavailable (check GEMINI_API_KEY)." });
    }
  };

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SpeechRec) {
      appendTurn({
        role: "gate",
        tag: "MIC UNAVAILABLE",
        status: "REFUSED",
        text: "Browser speech recognition is unavailable or blocked (try Chrome/Edge, or configure SARVAM_API_KEY in .env). You can type or tap a quick prompt anytime.",
      });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new (SpeechRec as any)();
    rec.lang = LOCALE_BY_LANG[activeLang] || "en-IN";
    rec.interimResults = false;
    setListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (ev: any) => {
      const transcript = ev.results?.[0]?.[0]?.transcript;
      setListening(false);
      if (transcript) {
        setInput("");
        void sendSay(transcript);
      }
    };
    rec.onerror = (ev: { error?: string }) => {
      setListening(false);
      appendTurn({
        role: "gate",
        tag: "MIC ERROR",
        status: "REFUSED",
        text: `Microphone speech error (${ev?.error || "blocked"}). Chrome/Edge supports Web Speech best, or set SARVAM_API_KEY in .env for server STT.`,
      });
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const activeCustomer = customers.find((c) => c.index === selectedIdx) ?? customers[selectedIdx] ?? FALLBACK_CUSTOMERS[0];
  const acctLast4 = activeCustomer?.refs?.[0]?.split("··")[1]?.trim() ?? activeCustomer?.debit_card_last4_hint ?? "0753";

  const callStageIndex = !callId
    ? -1
    : outcome === "escalated" || turns.some((t) => t.tag?.includes("HANDOFF") || t.text.toLowerCase().includes("escalat"))
      ? 5
      : turns.some((t) => t.role === "cbs")
        ? 4
        : awaiting === "consent"
          ? 3
          : awaiting === "otp" || awaiting === "last4" || tier >= 1
            ? 2
            : turns.length > 1
              ? 1
              : 0;

  const gateDecisions = turns
    .filter((t) => t.role === "gate" || t.role === "cbs" || t.tag?.includes("POLICY GATE"))
    .slice()
    .reverse();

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
          <Stamp kind={voiceStatus.streaming ? "cleared" : voiceStatus.server_voice ? "held" : "ink"} animate={false}>
            {voiceStatus.streaming ? "WS STREAM" : voiceStatus.server_voice ? "SARVAM VAD" : "BROWSER VOICE"}
          </Stamp>
          <GhostButton onClick={() => void replayIntro()} disabled={busy} title="Play AUra voice intro">
            Replay Intro
          </GhostButton>
          <GhostButton onClick={() => void toggleGeminiLive()} active={geminiLiveOn} title="Full-duplex Gemini Live Audio">
            {geminiLiveOn ? "Stop Gemini" : "Gemini Live"}
          </GhostButton>
          <GhostButton onClick={() => setSpeakReplies((v) => !v)} active={speakReplies}>
            {speakReplies ? "Voice On" : "Muted"}
          </GhostButton>
          <GhostButton onClick={toggleNoise} active={noiseOn} title="Simulate Indian street noise">
            {noiseOn ? "Noise On" : "Street Noise"}
          </GhostButton>
          <TierChip tier={tier} />
          {callId && (
            <GhostButton onClick={hangupCall} variant="danger" disabled={ended}>
              Hang up
            </GhostButton>
          )}
        </div>
      </div>

      {/* Caller Picker, Language Pills & Dial Bar */}
      <div className="doc space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label-caps mr-1">synthetic caller</span>
            {customers.map((c) => {
              const isSelected = selectedIdx === c.index;
              return (
                <button
                  key={c.index}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(c.index);
                    if (callId) void startCall(c.index);
                  }}
                  className={cn(
                    "rounded-[4px] border px-2.5 py-1.5 font-mono text-[11.5px] transition-colors",
                    isSelected
                      ? "border-[#682269] bg-[#682269] font-medium text-white shadow-xs"
                      : "border-line2 bg-paper2 text-inksoft hover:border-[#682269]/50 hover:text-ink"
                  )}
                >
                  {c.first_name} · {c.mobile_masked}
                </button>
              );
            })}
          </div>
          <InkButton variant="au" onClick={() => void startCall(selectedIdx)} disabled={busy} arrow>
            {callId ? "New call" : "Dial AUra"}
          </InkButton>
        </div>

        {/* Testing Verification Hint + Voice Engine */}
        <div className="grid gap-3 border-t border-line pt-3 lg:grid-cols-[1fr_auto]">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-dashed border-[#ec6423]/55 bg-au-orange-ink px-3.5 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[3px] bg-[#ec6423] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-white">
                testing only
              </span>
              <span className="text-[12px] text-inksoft">
                Say or enter these last 4 digits when AUra asks
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
              {activeCustomer?.refs && activeCustomer.refs.length > 0 ? (
                activeCustomer.refs.map((refStr) => {
                  const [label, digits] = refStr.split("··");
                  return (
                    <span
                      key={refStr}
                      className="rounded-[3px] border border-line2 bg-paper2 px-2.5 py-1 text-inksoft"
                    >
                      {label?.trim()} <strong className="ml-1 text-ink">{digits ?? activeCustomer.debit_card_last4_hint}</strong>
                    </span>
                  );
                })
              ) : (
                <>
                  <span className="rounded-[3px] border border-line2 bg-paper2 px-2.5 py-1 text-inksoft">
                    Account <strong className="ml-1 text-ink">{acctLast4}</strong>
                  </span>
                  <span className="rounded-[3px] border border-line2 bg-paper2 px-2.5 py-1 text-inksoft">
                    Debit card <strong className="ml-1 text-ink">{activeCustomer?.debit_card_last4_hint ?? "7742"}</strong>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="voice-mode-select" className="label-caps">
              voice
            </label>
            <select
              id="voice-mode-select"
              value={voiceMode}
              onChange={(e) => setVoiceMode(e.target.value as "auto" | "browser" | "sarvam" | "stream")}
              className="h-9 rounded-[4px] border border-line2 bg-paper2 px-2.5 font-mono text-[11.5px] text-ink focus:border-ink/40 focus:outline-none"
            >
              <option value="auto">Auto (Best available)</option>
              <option value="browser">Browser (free, built-in)</option>
              <option value="sarvam">Sarvam VAD (server)</option>
              <option value="stream">WS Stream (16 kHz PCM)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="label-caps mr-1.5">language</span>
            {LANG_PILLS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => void handleLanguageSelect(l.code)}
                className={cn(
                  "rounded-[3px] border px-2.5 py-1 font-mono text-[11px] transition-colors",
                  activeLang === l.code
                    ? "border-[#682269] bg-[#682269] font-medium text-white"
                    : "border-line2 bg-paper2 text-inksoft hover:border-[#682269]/45 hover:text-ink"
                )}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="label-caps mr-1">ambient</span>
            {(["none", "office", "call_center"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setAmbientPreset(p);
                  setBrowserAmbient(p);
                }}
                className={cn(
                  "rounded-[3px] border px-2 py-1 font-mono text-[10.5px] uppercase transition-colors",
                  ambientPreset === p
                    ? "border-ink/40 bg-ink text-paper"
                    : "border-line2 bg-paper2 text-inksoft hover:text-ink"
                )}
              >
                {p.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6-Step Call Progress */}
      <div className="doc px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-medium text-ink">Call progress</span>
          <span className="font-mono text-[10.5px] text-inksoft">
            {callStageIndex === -1 ? "Idle — waiting to dial" : "The agent's current move"}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {["Answer", "Clarify", "Verify", "Confirm", "Act", "Transfer"].map((step, idx) => {
            const done = callStageIndex > idx;
            const active = callStageIndex === idx;
            return (
              <div key={step} className="space-y-1.5">
                <div
                  className={cn(
                    "h-1.5 w-full rounded-full transition-colors",
                    done ? "bg-cleared" : active ? "bg-ink" : "bg-line2"
                  )}
                />
                <div
                  className={cn(
                    "font-mono text-[11px]",
                    active ? "font-semibold text-ink" : done ? "text-cleared" : "text-inksoft"
                  )}
                >
                  {step}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left: Transcript & Composer */}
        <div className="doc flex h-[440px] flex-col overflow-hidden lg:sticky lg:top-20">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-3">
              <DeskHead size={20} thinking={busy} className="text-ink" />
              <span className="font-mono text-[11.5px] text-ink">
                {callId ? monoId(callId, 18) : "no active call"}
              </span>
              <VoiceWaveform active={liveVoiceOn || busy} className="hidden sm:flex" />
            </div>
            <span className="font-mono text-[10.5px] uppercase text-inksoft">
              {ended ? `ended · ${outcome ?? "closed"}` : awaiting ? `awaiting ${awaiting}` : callId ? "connected" : "idle"}
            </span>
          </div>

          <div ref={scrollRef} className="chat-scroll flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            {turns.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <p className="text-[14px] text-inksoft">
                  Select a synthetic AU Bank caller above and press <strong className="text-ink">Dial AUra</strong> to begin.
                </p>
                <p className="mt-2 font-mono text-[11px] text-inksoft">
                  Press <Kbd>/</Kbd> anytime to focus the composer
                </p>
              </div>
            )}

            {turns.map((t) => {
              if (t.role === "caller") {
                const activeCustomer = customers.find((c) => c.index === selectedIdx) ?? customers[selectedIdx] ?? FALLBACK_CUSTOMERS[0];
  const acctLast4 = activeCustomer?.refs?.[0]?.split("··")[1]?.trim() ?? activeCustomer?.debit_card_last4_hint ?? "0753";

  const callStageIndex = !callId
    ? -1
    : outcome === "escalated" || turns.some((t) => t.tag?.includes("HANDOFF") || t.text.toLowerCase().includes("escalat"))
      ? 5
      : turns.some((t) => t.role === "cbs")
        ? 4
        : awaiting === "consent"
          ? 3
          : awaiting === "otp" || awaiting === "last4" || tier >= 1
            ? 2
            : turns.length > 1
              ? 1
              : 0;

  const gateDecisions = turns
    .filter((t) => t.role === "gate" || t.role === "cbs" || t.tag?.includes("POLICY GATE"))
    .slice()
    .reverse();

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
                const activeCustomer = customers.find((c) => c.index === selectedIdx) ?? customers[selectedIdx] ?? FALLBACK_CUSTOMERS[0];
  const acctLast4 = activeCustomer?.refs?.[0]?.split("··")[1]?.trim() ?? activeCustomer?.debit_card_last4_hint ?? "0753";

  const callStageIndex = !callId
    ? -1
    : outcome === "escalated" || turns.some((t) => t.tag?.includes("HANDOFF") || t.text.toLowerCase().includes("escalat"))
      ? 5
      : turns.some((t) => t.role === "cbs")
        ? 4
        : awaiting === "consent"
          ? 3
          : awaiting === "otp" || awaiting === "last4" || tier >= 1
            ? 2
            : turns.length > 1
              ? 1
              : 0;

  const gateDecisions = turns
    .filter((t) => t.role === "gate" || t.role === "cbs" || t.tag?.includes("POLICY GATE"))
    .slice()
    .reverse();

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
              const activeCustomer = customers.find((c) => c.index === selectedIdx) ?? customers[selectedIdx] ?? FALLBACK_CUSTOMERS[0];
  const acctLast4 = activeCustomer?.refs?.[0]?.split("··")[1]?.trim() ?? activeCustomer?.debit_card_last4_hint ?? "0753";

  const callStageIndex = !callId
    ? -1
    : outcome === "escalated" || turns.some((t) => t.tag?.includes("HANDOFF") || t.text.toLowerCase().includes("escalat"))
      ? 5
      : turns.some((t) => t.role === "cbs")
        ? 4
        : awaiting === "consent"
          ? 3
          : awaiting === "otp" || awaiting === "last4" || tier >= 1
            ? 2
            : turns.length > 1
              ? 1
              : 0;

  const gateDecisions = turns
    .filter((t) => t.role === "gate" || t.role === "cbs" || t.tag?.includes("POLICY GATE"))
    .slice()
    .reverse();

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
          <div className="border-t border-line bg-paper2 p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendSay(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  lastActivityRef.current = Date.now();
                }}
                disabled={ended || busy}
                placeholder="Speak or type in 12 AU Bank languages (starts call automatically)…"
                className="h-9 flex-1 rounded-[4px] border border-line2 bg-paper px-3 text-[13px] text-ink placeholder:text-inksoft focus:border-ink/40 focus:outline-none disabled:opacity-40"
              />
              <GhostButton
                onClick={() => void toggleLiveVoice()}
                disabled={!callId || ended || busy}
                active={listening || liveVoiceOn}
                title="Live Voice (WebSocket / Sarvam VAD / Browser Mic)"
              >
                {liveVoiceOn ? "Stop Voice" : listening ? "Listening…" : "Live Mic"}
              </GhostButton>
              <InkButton type="submit" disabled={ended || busy || !input.trim()} className="h-9 px-4">
                Send
              </InkButton>
            </form>
            <p className="mt-2 font-mono text-[10.5px] text-inksoft">
              Use headphones to talk hands-free and to interrupt AUra mid-sentence.
            </p>
          </div>
        </div>

        {/* Right: Authentication, Policy Gate, SMS Inbox, Keypad, Ledger */}
        <div className="space-y-4">
          <div className="doc p-4">
            <SectionLabel>authentication</SectionLabel>
            <div className="mt-3 divide-y divide-line text-[12px]">
              {[
                { label: "Tier 0 · General information", unlocked: true },
                { label: "Tier 1 · Verified, personal details", unlocked: tier >= 1 },
                { label: "Tier 2 · Strong, actions", unlocked: tier >= 2 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                  <span className="text-inksoft">{row.label}</span>
                  <Stamp kind={row.unlocked ? "cleared" : "ink"} animate={false}>
                    {row.unlocked ? "Unlocked" : "Locked"}
                  </Stamp>
                </div>
              ))}
            </div>
          </div>

          <div className="doc p-4">
            <div className="flex items-center justify-between gap-2">
              <SectionLabel>policy gate decisions</SectionLabel>
              <span className="font-mono text-[10px] text-inksoft">rules decide</span>
            </div>
            <div className="rail-scroll mt-3 max-h-[170px] space-y-2 overflow-y-auto">
              {gateDecisions.length === 0 ? (
                <p className="font-mono text-[11px] text-inksoft">
                  Decisions appear here, newest first, once the call starts.
                </p>
              ) : (
                gateDecisions.map((g) => (
                  <div key={g.id} className="rounded-[4px] border border-line bg-paper2 p-2.5 text-[11.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase text-inksoft">{g.tag ?? "POLICY GATE"}</span>
                      <Stamp
                        kind={g.status === "DENY" ? "refused" : g.status === "NEEDS_AUTH" || g.status === "ESCALATE" ? "held" : "cleared"}
                        animate={false}
                      >
                        {g.status ?? "ALLOW"}
                      </Stamp>
                    </div>
                    <p className="mt-1 text-ink">{g.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="doc p-4">
            <SectionLabel>session manifest</SectionLabel>
            <div className="mt-3">
              <ManifestRow left="caller" right={customers[selectedIdx]?.first_name ?? "—"} />
              <ManifestRow left="debit last-4 hint" right={`•••• ${customers[selectedIdx]?.debit_card_last4_hint ?? "—"}`} mono />
              <ManifestRow left="trust tier" right={`Tier ${tier}`} mono />
              <ManifestRow left="language" right={activeLang.toUpperCase()} mono />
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

          <div className={cn("doc p-4", dtmfFallback && "border-held/60")}>
            <SectionLabel>dtmf keypad {dtmfFallback ? "· fallback active" : ""}</SectionLabel>
            {dtmfFallback && (
              <p className="mt-2 font-mono text-[10.5px] text-held">
                2 voice retries detected — enter OTP/last-4 via keypad.
              </p>
            )}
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
              <span>last-4 / OTP (1–8)</span>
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
