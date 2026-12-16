import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  PhoneOff,
  PhoneCall,
  Bot,
  CheckCircle2,
  ListFilter,
  Sliders,
  FileCheck2,
  Activity,
} from 'lucide-react';

interface StepItem {
  number: number;
  label: string;
  title: string;
  description: string;
}

const STEPS: StepItem[] = [
  {
    number: 1,
    label: 'STEP 1',
    title: 'Detect Language & Intent',
    description:
      'Caller speaks naturally in English, Hindi, Hinglish, Marathi, or Gujarati—no rigid IVR menus or keypresses required.',
  },
  {
    number: 2,
    label: 'STEP 2',
    title: 'Verify via Policy Gate',
    description:
      'Deterministic control plane enforces TIER_0 → TIER_2 authentication, OTP/DTMF capture, and explicit read-back confirmation.',
  },
  {
    number: 3,
    label: 'STEP 3',
    title: 'Resolve or Warm Transfer',
    description:
      'Executes verified Mock CBS actions with a reference ID, or transfers to a human desk with full CRM context and audit trail.',
  },
];

const SPECTRUM_BARS = [
  0.34, 0.56, 0.82, 0.48, 0.94, 0.7, 0.42, 0.88, 1.0, 0.64, 0.52, 0.86, 0.74, 0.46, 0.82, 0.58,
  0.92, 0.48, 0.72, 0.4, 0.68, 0.84, 0.54, 0.38, 0.76, 0.62, 0.44, 0.88,
];

export const HowItWorksSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isCallEnded, setIsCallEnded] = useState(false);
  const [callSeconds, setCallSeconds] = useState(42);

  useEffect(() => {
    if (isCallEnded) return;
    const timer = window.setInterval(() => {
      setCallSeconds((prev) => (prev >= 180 ? 42 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCallEnded]);

  const formattedTime = `00:${String(callSeconds).padStart(2, '0')}`;

  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-24 lg:py-28 bg-[#FAF7F2]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Side: Rich Dark-Slate (#0F172A) Interactive Command-Center Stage */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="relative rounded-3xl bg-[#0F172A] text-white shadow-2xl border border-white/10 overflow-hidden"
            >
              {/* Subtle ambient radial glow inside dark-slate command center */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(22,104,227,0.28)_0%,rgba(22,104,227,0)_70%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(224,99,30,0.18)_0%,rgba(224,99,30,0)_70%)]"
              />

              {/* Command Center Header Bar */}
              <div className="relative px-6 py-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#1668E3]/20 border border-[#1668E3]/40 text-[#5AA0FF] flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base text-white truncate">
                      AI voice agent
                    </h3>
                    <p className="text-xs text-slate-300 truncate">
                      English · Lead from WhatsApp
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#E0631E]/20 text-[#FF9457] border border-[#E0631E]/35">
                    • Auto-dialling
                  </span>
                  <span className="font-mono text-sm font-semibold text-white tabular-nums">
                    {isCallEnded ? '00:42' : formattedTime}
                  </span>
                </div>
              </div>

              {/* Real-Time Audio Spectrum & Live Call Telemetry Strip */}
              <div className="relative px-6 py-5 border-b border-white/10 bg-slate-900/55">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-3">
                  <div className="inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#5AA0FF]" />
                    <span>Live audio spectrum</span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-300">
                    {isCallEnded ? 'Paused' : isMuted ? 'Mic muted' : 'Streaming 16 kHz'}
                  </span>
                </div>

                <div
                  className="h-16 rounded-2xl bg-[#091224] border border-white/8 px-3 flex items-center justify-center gap-1.5"
                  aria-label="Real-time audio spectrum bars"
                >
                  {SPECTRUM_BARS.map((height, idx) => {
                    const paused = isMuted || isCallEnded;
                    const boost = activeStep === 2 ? Math.min(1, height * 1.18) : height * 0.88;
                    return (
                      <motion.span
                        key={idx}
                        animate={
                          paused
                            ? { scaleY: 0.14 }
                            : {
                                scaleY: [
                                  0.18,
                                  boost,
                                  0.26 + (idx % 3) * 0.12,
                                  boost * 0.84,
                                  0.18,
                                ],
                              }
                        }
                        transition={
                          paused
                            ? { duration: 0.2 }
                            : {
                                duration:
                                  activeStep === 2
                                    ? 0.58 + (idx % 4) * 0.1
                                    : 0.95 + (idx % 4) * 0.16,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: idx * 0.03,
                              }
                        }
                        style={{
                          transformOrigin: 'center',
                          height: '44px',
                        }}
                        className={`w-1 sm:w-1.5 rounded-full transition-colors ${
                          isCallEnded
                            ? 'bg-slate-600/40'
                            : isMuted
                            ? 'bg-slate-500/60'
                            : idx % 5 === 0
                            ? 'bg-[#E0631E]'
                            : 'bg-[#1668E3]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Step-Synchronized Motion State Panel */}
              <div className="relative px-6 py-5 border-b border-white/10">
                <AnimatePresence mode="wait">
                  {activeStep === 1 && (
                    <motion.div
                      key="telemetry-step-1"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl bg-white/[0.04] border border-white/10 p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF9457]">
                          <ListFilter className="w-4 h-4" />
                          <span>Lead ingestion & deduplication</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          Batch #408
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-left">
                        <div className="rounded-xl bg-white/[0.04] p-3 border border-white/6">
                          <div className="text-[11px] text-slate-400">Queued</div>
                          <div className="mt-1 font-mono font-bold text-lg text-white tabular-nums">
                            1,240
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-3 border border-white/6">
                          <div className="text-[11px] text-slate-400">Filtered</div>
                          <div className="mt-1 font-mono font-bold text-lg text-[#FF9457] tabular-nums">
                            52
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-3 border border-white/6">
                          <div className="text-[11px] text-slate-400">Ready</div>
                          <div className="mt-1 font-mono font-bold text-lg text-[#5AA0FF] tabular-nums">
                            1,188
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 2 && (
                    <motion.div
                      key="telemetry-step-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl bg-white/[0.04] border border-[#1668E3]/35 p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5AA0FF]">
                          <Sliders className="w-4 h-4" />
                          <span>AI employee profile active</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-300">
                          Warm Sales Desk
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-left">
                        <div className="rounded-xl bg-white/[0.04] p-3 border border-white/6">
                          <div className="text-[11px] text-slate-400">Language</div>
                          <div className="mt-1 font-semibold text-sm text-white">
                            English
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-3 border border-white/6">
                          <div className="text-[11px] text-slate-400">Voice</div>
                          <div className="mt-1 font-semibold text-sm text-[#5AA0FF]">
                            Aria · HD
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] p-3 border border-white/6">
                          <div className="text-[11px] text-slate-400">Knowledge</div>
                          <div className="mt-1 font-semibold text-sm text-[#FF9457]">
                            Synced
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 3 && (
                    <motion.div
                      key="telemetry-step-3"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl bg-white/[0.04] border border-emerald-400/30 p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                          <FileCheck2 className="w-4 h-4" />
                          <span>Call outcome recorded</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-300">
                          CRM synced
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3.5 py-2.5 border border-white/6 text-xs">
                        <div className="flex items-center gap-2 text-white font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Interested · Callback scheduled after 6:00 PM</span>
                        </div>
                        <span className="font-mono text-[#5AA0FF]">Logged</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* LIVE TRANSCRIPT Section */}
              <div className="relative px-6 py-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-[0.14em] text-slate-400">
                    LIVE TRANSCRIPT
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Real-time stream
                  </span>
                </div>

                {/* Agent Bubble */}
                <div className="rounded-2xl rounded-tl-md bg-white/[0.06] border border-white/10 px-4 py-3">
                  <div className="text-[11px] font-bold text-[#5AA0FF] mb-0.5">
                    Agent
                  </div>
                  <p className="text-sm leading-relaxed text-slate-100">
                    Namaste! Welcome to AU Bank. Main aapki FD rates, balance ya card block mein kaise madad karoon?
                  </p>
                </div>

                {/* User Bubble */}
                <div className="ml-6 rounded-2xl rounded-tr-md bg-[#1668E3] px-4 py-3 shadow-[0_8px_20px_rgba(22,104,227,0.28)]">
                  <div className="text-[11px] font-bold text-white/75 mb-0.5">
                    Caller
                  </div>
                  <p className="text-sm leading-relaxed text-white">
                    &quot;Mera debit card kho gaya hai, please block kar do.&quot;
                  </p>
                </div>
              </div>

              {/* Command Center Controls Footer */}
              <div className="relative px-6 py-4 bg-slate-950/65 border-t border-white/10 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  Interactive call monitor
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                    aria-pressed={isMuted}
                    className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3] ${
                      isMuted
                        ? 'bg-white text-[#0F172A] border-white'
                        : 'bg-white/10 text-white border-white/15 hover:bg-white/15'
                    }`}
                  >
                    {isMuted ? (
                      <MicOff className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCallEnded(!isCallEnded)}
                    aria-label={isCallEnded ? 'Resume call simulation' : 'End call'}
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-[0_6px_16px_rgba(224,99,30,0.34)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0631E] ${
                      isCallEnded
                        ? 'bg-[#1668E3] hover:bg-[#0F52BA]'
                        : 'bg-[#E0631E] hover:bg-[#c85517]'
                    }`}
                  >
                    {isCallEnded ? (
                      <PhoneCall className="w-4 h-4" />
                    ) : (
                      <PhoneOff className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Side: Eyebrow, Heading, Subtext & Interactive 3-Step Cards */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            >
              <p className="text-xs font-bold tracking-[0.14em] text-[#E0631E] uppercase">
                HOW IT WORKS
              </p>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.14] tracking-tight text-[#141820] [text-wrap:balance]">
                Three steps from a list to a conversation.
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-[1.65] text-[#525B6C] max-w-2xl">
                You bring the list and the brief. The dialling, the language and the follow-up run on their own.
              </p>
            </motion.div>

            {/* Interactive Step Cards */}
            <div className="mt-9 space-y-4">
              {STEPS.map((step) => {
                const isActive = activeStep === step.number;
                return (
                  <motion.button
                    key={step.number}
                    type="button"
                    onClick={() => setActiveStep(step.number)}
                    onMouseEnter={() => setActiveStep(step.number)}
                    whileHover={{ x: 3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                    aria-pressed={isActive}
                    className={`relative w-full text-left rounded-2xl p-5 sm:p-6 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3] ${
                      isActive
                        ? 'bg-white border border-[#1668E3]/45 shadow-[0_14px_34px_rgba(22,104,227,0.12)] ring-4 ring-[#1668E3]/8'
                        : 'bg-white/70 hover:bg-white border border-[#141820]/8 shadow-[0_2px_8px_rgba(20,24,32,0.02)]'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-sm font-bold shrink-0 transition-colors ${
                          isActive
                            ? 'bg-[#1668E3] text-white'
                            : 'bg-[#F2ECE1] text-[#525B6C]'
                        }`}
                      >
                        0{step.number}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-bold tracking-[0.12em] text-[#E0631E] uppercase">
                          {step.label}
                        </div>
                        <h3 className="mt-1 font-display font-bold text-lg sm:text-xl text-[#141820]">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm sm:text-[15px] leading-[1.6] text-[#525B6C]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
