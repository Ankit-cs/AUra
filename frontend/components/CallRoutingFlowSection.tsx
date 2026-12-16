import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  PhoneIncoming,
  Sparkles,
  Database,
  UserCheck,
  ArrowRight,
  CheckCircle2,
  Headphones,
} from 'lucide-react';

type NodeId = 'incoming' | 'orb' | 'crm' | 'handover';

interface NodeMeta {
  id: NodeId;
  title: string;
  subtitle: string;
  tooltipTitle: string;
  tooltipBody: string;
  tooltipMetric: string;
  accent: 'blue' | 'orange' | 'emerald';
}

const NODE_DETAILS: Record<NodeId, NodeMeta> = {
  incoming: {
    id: 'incoming',
    title: 'Incoming Customer Call',
    subtitle: 'DID / Toll-free / Click-to-call',
    tooltipTitle: 'Zero-Queue Pickup',
    tooltipBody:
      'Every inbound or callback request connects in under 300ms with automatic caller ID lookup.',
    tooltipMetric: '0s hold time · 24/7 availability',
    accent: 'blue',
  },
  orb: {
    id: 'orb',
    title: 'AOTMS Multilingual AI Orb',
    subtitle: 'English · हिन्दी · తెలుగు · Intent Engine',
    tooltipTitle: 'Real-Time Intent & Voice Routing',
    tooltipBody:
      'Detects language automatically, resolves routine queries, and triggers live API webhooks mid-call.',
    tooltipMetric: '< 380ms voice-to-voice response',
    accent: 'blue',
  },
  crm: {
    id: 'crm',
    title: 'CRM & Calendar Sync',
    subtitle: 'Zoho · Salesforce · WhatsApp',
    tooltipTitle: 'Automated Post-Call Writeback',
    tooltipBody:
      'Books calendar slots, updates lead stages in Zoho/Salesforce, and dispatches instant WhatsApp confirmations.',
    tooltipMetric: '82% calls resolved end-to-end',
    accent: 'emerald',
  },
  handover: {
    id: 'handover',
    title: 'Instant Warm Human Handover',
    subtitle: 'Complex query → Live agent',
    tooltipTitle: 'Context-Rich Live Transfer',
    tooltipBody:
      'Transfers VIP or complex escalations directly to your human desk with a live transcript and sentiment brief.',
    tooltipMetric: '100% context preserved · 0 repeats',
    accent: 'orange',
  },
};

export const CallRoutingFlowSection: React.FC = () => {
  const [activeNode, setActiveNode] = useState<NodeId | null>(null);

  const isPathHighlighted = (branch: 'left' | 'crm' | 'handover') => {
    if (!activeNode) return true;
    if (activeNode === 'incoming') return branch === 'left' || branch === 'crm' || branch === 'handover';
    if (activeNode === 'orb') return true;
    if (activeNode === 'crm') return branch === 'left' || branch === 'crm';
    if (activeNode === 'handover') return branch === 'left' || branch === 'handover';
    return false;
  };

  const tooltipNode = activeNode ? NODE_DETAILS[activeNode] : null;

  return (
    <section
      id="call-routing-flow"
      className="relative py-20 lg:py-24 bg-[#FAF8F5] overflow-hidden border-t border-[#141820]/[0.06]"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(29,99,237,0.08)_0%,rgba(224,99,30,0.05)_50%,transparent_75%)] blur-2xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#E0631E]">
            Call-Routing &amp; Human Handover
          </div>
          <h2 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] tracking-tight text-[#141820] text-balance">
            Every call routed to resolution, or handed over warm
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-[1.6] text-[#525B6C]">
            Hover over any node to inspect how calls flow from first ring through our multilingual orb into your CRM or live team.
          </p>
        </motion.div>

        {/* Interactive Floating Glass Stage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="relative rounded-3xl bg-white/75 backdrop-blur-xl border border-[#141820]/[0.08] shadow-[0_24px_60px_rgba(9,30,66,0.08)] p-6 sm:p-8 lg:p-10"
        >
          {/* Desktop Interactive Horizontal Node Diagram */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center">
            {/* Curved Connector SVG Overlay (Desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 320"
              preserveAspectRatio="none"
              className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-0"
            >
              <defs>
                <linearGradient id="pulseBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#38BDF8" stopOpacity="1" />
                  <stop offset="100%" stopColor="#1D63ED" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="pulseOrange" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.3" />
                  <stop offset="50%" stopColor="#E0631E" stopOpacity="1" />
                  <stop offset="100%" stopColor="#E0631E" stopOpacity="0.9" />
                </linearGradient>
                <filter id="glowLine" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Left Incoming -> Center Orb Path */}
              <path
                id="path-incoming"
                d="M 245 160 C 315 160, 330 160, 395 160"
                fill="none"
                stroke={isPathHighlighted('left') ? '#1D63ED' : '#CBD5E1'}
                strokeWidth={isPathHighlighted('left') ? '3' : '2'}
                strokeOpacity={isPathHighlighted('left') ? 0.55 : 0.35}
                className="transition-all duration-300"
              />
              {isPathHighlighted('left') && (
                <circle r="5" fill="#1D63ED" filter="url(#glowLine)">
                  <animateMotion dur="2.2s" repeatCount="indefinite" path="M 245 160 C 315 160, 330 160, 395 160" />
                </circle>
              )}

              {/* Center Orb -> Top Branch (CRM & Calendar Sync) */}
              <path
                id="path-crm"
                d="M 605 152 C 665 152, 675 82, 745 82"
                fill="none"
                stroke={isPathHighlighted('crm') ? '#1D63ED' : '#CBD5E1'}
                strokeWidth={isPathHighlighted('crm') ? '3' : '2'}
                strokeOpacity={isPathHighlighted('crm') ? 0.6 : 0.3}
                className="transition-all duration-300"
              />
              {isPathHighlighted('crm') && (
                <circle r="5" fill="#10B981" filter="url(#glowLine)">
                  <animateMotion dur="2.5s" repeatCount="indefinite" path="M 605 152 C 665 152, 675 82, 745 82" />
                </circle>
              )}

              {/* Center Orb -> Bottom Branch (Warm Human Handover) */}
              <path
                id="path-handover"
                d="M 605 168 C 665 168, 675 238, 745 238"
                fill="none"
                stroke={isPathHighlighted('handover') ? '#E0631E' : '#CBD5E1'}
                strokeWidth={isPathHighlighted('handover') ? '3' : '2'}
                strokeOpacity={isPathHighlighted('handover') ? 0.65 : 0.3}
                className="transition-all duration-300"
              />
              {isPathHighlighted('handover') && (
                <circle r="5" fill="#E0631E" filter="url(#glowLine)">
                  <animateMotion dur="2.8s" repeatCount="indefinite" path="M 605 168 C 665 168, 675 238, 745 238" />
                </circle>
              )}
            </svg>

            {/* NODE 1: Incoming Customer Call */}
            <div className="lg:col-span-3 relative z-10">
              <button
                type="button"
                onMouseEnter={() => setActiveNode('incoming')}
                onMouseLeave={() => setActiveNode(null)}
                onFocus={() => setActiveNode('incoming')}
                onBlur={() => setActiveNode(null)}
                onClick={() => setActiveNode(activeNode === 'incoming' ? null : 'incoming')}
                className={`w-full text-left rounded-2xl p-5 bg-white/95 backdrop-blur-md border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] ${
                  activeNode === 'incoming'
                    ? 'border-[#1D63ED] shadow-[0_16px_38px_rgba(29,99,237,0.18)] -translate-y-0.5'
                    : 'border-[#141820]/10 shadow-[0_10px_28px_rgba(9,30,66,0.06)] hover:border-[#1D63ED]/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1D63ED]/10 text-[#1D63ED] flex items-center justify-center shrink-0">
                    <PhoneIncoming className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-[#525B6C]">
                    Step 01
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#141820]">
                  {NODE_DETAILS.incoming.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#525B6C]">
                  {NODE_DETAILS.incoming.subtitle}
                </p>
              </button>
            </div>

            {/* Mobile Connector Arrow */}
            <div className="flex lg:hidden justify-center text-[#1D63ED]/60" aria-hidden="true">
              <ArrowRight className="w-5 h-5 rotate-90" />
            </div>

            {/* NODE 2 (Center): AOTMS Multilingual AI Orb */}
            <div className="lg:col-span-4 relative z-10 flex justify-center">
              <button
                type="button"
                onMouseEnter={() => setActiveNode('orb')}
                onMouseLeave={() => setActiveNode(null)}
                onFocus={() => setActiveNode('orb')}
                onBlur={() => setActiveNode(null)}
                onClick={() => setActiveNode(activeNode === 'orb' ? null : 'orb')}
                className={`w-full max-w-[300px] text-center rounded-3xl p-6 bg-[#091E42] text-white border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] ${
                  activeNode === 'orb'
                    ? 'border-sky-400 shadow-[0_22px_48px_rgba(29,99,237,0.34)] -translate-y-1'
                    : 'border-white/15 shadow-[0_18px_42px_rgba(9,30,66,0.24)] hover:border-sky-400/60'
                }`}
              >
                <div className="relative mx-auto w-16 h-16 rounded-full bg-[radial-gradient(circle_at_30%_30%,#38BDF8_0%,#1D63ED_48%,#091E42_100%)] shadow-[0_0_28px_rgba(56,189,248,0.45)] flex items-center justify-center mb-4">
                  <span className="absolute inset-0 rounded-full border border-sky-300/40 animate-ping opacity-30" />
                  <Sparkles className="w-6 h-6 text-amber-300" />
                </div>
                <div className="text-[11px] font-bold tracking-wider uppercase text-sky-300 mb-1">
                  Core Intelligence
                </div>
                <h3 className="font-display font-bold text-lg text-white">
                  {NODE_DETAILS.orb.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300">
                  {NODE_DETAILS.orb.subtitle}
                </p>
              </button>
            </div>

            {/* Mobile Connector Arrow */}
            <div className="flex lg:hidden justify-center text-[#1D63ED]/60" aria-hidden="true">
              <ArrowRight className="w-5 h-5 rotate-90" />
            </div>

            {/* NODE 3 & 4 (Right Branches): CRM Sync + Warm Human Handover */}
            <div className="lg:col-span-5 relative z-10 flex flex-col gap-5">
              {/* Branch A: CRM & Calendar Sync */}
              <button
                type="button"
                onMouseEnter={() => setActiveNode('crm')}
                onMouseLeave={() => setActiveNode(null)}
                onFocus={() => setActiveNode('crm')}
                onBlur={() => setActiveNode(null)}
                onClick={() => setActiveNode(activeNode === 'crm' ? null : 'crm')}
                className={`w-full text-left rounded-2xl p-5 bg-white/95 backdrop-blur-md border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] ${
                  activeNode === 'crm'
                    ? 'border-emerald-500 shadow-[0_16px_38px_rgba(16,185,129,0.18)] -translate-y-0.5'
                    : 'border-[#141820]/10 shadow-[0_10px_28px_rgba(9,30,66,0.06)] hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-700 flex items-center justify-center shrink-0">
                      <Database className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700">
                      Automated Sync
                    </span>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                </div>
                <h3 className="font-display font-bold text-base text-[#141820]">
                  {NODE_DETAILS.crm.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#525B6C]">
                  {NODE_DETAILS.crm.subtitle}
                </p>
              </button>

              {/* Branch B: Instant Warm Human Handover */}
              <button
                type="button"
                onMouseEnter={() => setActiveNode('handover')}
                onMouseLeave={() => setActiveNode(null)}
                onFocus={() => setActiveNode('handover')}
                onBlur={() => setActiveNode(null)}
                onClick={() => setActiveNode(activeNode === 'handover' ? null : 'handover')}
                className={`w-full text-left rounded-2xl p-5 bg-white/95 backdrop-blur-md border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0631E] ${
                  activeNode === 'handover'
                    ? 'border-[#E0631E] shadow-[0_16px_38px_rgba(224,99,30,0.2)] -translate-y-0.5'
                    : 'border-[#141820]/10 shadow-[0_10px_28px_rgba(9,30,66,0.06)] hover:border-[#E0631E]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="inline-flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#E0631E]/12 text-[#E0631E] flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#E0631E]">
                      Escalation Path
                    </span>
                  </div>
                  <Headphones className="w-4 h-4 text-[#E0631E] shrink-0" />
                </div>
                <h3 className="font-display font-bold text-base text-[#141820]">
                  {NODE_DETAILS.handover.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#525B6C]">
                  {NODE_DETAILS.handover.subtitle}
                </p>
              </button>
            </div>
          </div>

          {/* Interactive Tooltip Inspection Bar */}
          <div className="mt-8 min-h-[82px]">
            <AnimatePresence mode="wait">
              {tooltipNode ? (
                <motion.div
                  key={tooltipNode.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-2xl bg-[#091E42] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_12px_30px_rgba(9,30,66,0.18)]"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      {tooltipNode.tooltipTitle}
                    </div>
                    <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                      {tooltipNode.tooltipBody}
                    </p>
                  </div>
                  <div className="shrink-0 font-mono tabular-nums text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-emerald-300 whitespace-nowrap">
                    {tooltipNode.tooltipMetric}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="default-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl bg-[#F2ECE1]/70 border border-[#141820]/[0.06] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-[#525B6C]"
                >
                  <span>
                    Hover or tap any routing node above to inspect live branching rules and transfer telemetry.
                  </span>
                  <span className="font-semibold text-[#141820] whitespace-nowrap">
                    Real-time SIP &amp; WebRTC routing
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CallRoutingFlowSection;
