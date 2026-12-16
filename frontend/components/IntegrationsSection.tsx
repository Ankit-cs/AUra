import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  MessageCircle,
  Workflow,
  Share2,
  Table2,
  Calendar,
  Send,
  Code2,
} from 'lucide-react';
import { IntegrationsFlow3D } from './IntegrationsFlow3D';
import type { ModalType } from './Navbar';

interface IntegrationsSectionProps {
  onOpenModal: (modal: ModalType) => void;
}

interface IntegrationItem {
  id: string;
  name: string;
  role: string;
  accent: string;
  icon: React.ReactNode;
}

const TOP_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'exotel',
    name: 'Exotel SIP',
    role: 'Inbound PSTN & DTMF',
    accent: '#16A34A',
    icon: <MessageCircle className="w-5 h-5 text-[#16A34A]" />,
  },
  {
    id: 'sarvam',
    name: 'Sarvam AI',
    role: 'Indic STT & Bulbul TTS',
    accent: '#E0631E',
    icon: <Workflow className="w-5 h-5 text-[#E0631E]" />,
  },
  {
    id: 'policy-gate',
    name: 'Policy Gate FSM',
    role: 'TIER_0 → TIER_2 Auth',
    accent: '#1668E3',
    icon: <Share2 className="w-5 h-5 text-[#1668E3]" />,
  },
  {
    id: 'knowledge-base',
    name: 'AU Bank KB',
    role: 'CASA, TD, Loans & Rates',
    accent: '#0F52BA',
    icon: <Send className="w-5 h-5 text-[#0F52BA]" />,
  },
];

const BOTTOM_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'mock-cbs',
    name: 'Mock CBS API',
    role: 'Balances, Cards & FDs',
    accent: '#15803D',
    icon: <Table2 className="w-5 h-5 text-[#15803D]" />,
  },
  {
    id: 'audit-ledger',
    name: 'Audit Ledger',
    role: 'Hash-chained interaction log',
    accent: '#1668E3',
    icon: <Calendar className="w-5 h-5 text-[#1668E3]" />,
  },
  {
    id: 'crm-handoff',
    name: 'Warm Transfer',
    role: 'P0/P1/P2 CRM screen-pop',
    accent: '#E0631E',
    icon: <Code2 className="w-5 h-5 text-[#E0631E]" />,
  },
];

export const IntegrationsSection: React.FC<IntegrationsSectionProps> = ({
  onOpenModal,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section
      id="integrations"
      className="py-20 sm:py-24 lg:py-28 bg-[#F2ECE1]/65 border-y border-[#141820]/8"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="text-center max-w-3xl mx-auto"
        >
          <p className="text-xs font-bold tracking-[0.14em] text-[#E0631E] uppercase">
            ARCHITECTURE &amp; INTEGRATIONS
          </p>
          <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.14] tracking-tight text-[#141820] [text-wrap:balance]">
            Built for AU Bank&apos;s real-time voice &amp; policy stack.
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-[1.65] text-[#525B6C]">
            Calls enter through Exotel SIP and Sarvam Indic speech models, pass through a deterministic Policy Gate and AU Bank Knowledge Base, execute verified Mock CBS actions, and log every turn to an immutable audit ledger.
          </p>
        </motion.div>

        {/* Animated Data Flow Hub */}
        <div className="mt-14 relative">
          {/* Top Row: 4 Integration Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {TOP_INTEGRATIONS.map((item, idx) => {
              const isHighlighted = hoveredId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onOpenModal('integrations')}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  whileHover={{ y: -4 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 28,
                    delay: idx * 0.05,
                  }}
                  className={`group text-left bg-white rounded-2xl p-5 border transition-all cursor-pointer ${
                    isHighlighted
                      ? 'border-[#1668E3]/45 shadow-[0_16px_34px_rgba(22,104,227,0.14)]'
                      : 'border-[#141820]/8 shadow-[0_6px_20px_rgba(20,24,32,0.04)] hover:border-[#1668E3]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#141820]/6 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {item.icon}
                    </div>
                    <span className="text-[11px] font-medium text-[#525B6C]">
                      {item.role}
                    </span>
                  </div>
                  <div className="mt-4 font-display font-bold text-base text-[#141820] group-hover:text-[#1668E3] transition-colors">
                    {item.name}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Top SVG Animated Data-Flow Beams (Desktop) */}
          <div className="hidden lg:block relative h-20 w-full -my-1 pointer-events-none" aria-hidden="true">
            <svg
              viewBox="0 0 1000 80"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="beamBlueTop" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1668E3" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#1668E3" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#E0631E" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              {[
                { x: 122, id: 'whatsapp', delay: 0 },
                { x: 374, id: 'n8n', delay: 0.45 },
                { x: 626, id: 'meta', delay: 0.9 },
                { x: 878, id: 'aisensy', delay: 1.35 },
              ].map((beam) => {
                const pathD = `M ${beam.x} 0 C ${beam.x} 44, 500 32, 500 80`;
                const active = hoveredId === beam.id;
                return (
                  <g key={beam.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={active ? '#1668E3' : '#141820'}
                      strokeOpacity={active ? 0.45 : 0.12}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <motion.path
                      d={pathD}
                      fill="none"
                      stroke="url(#beamBlueTop)"
                      strokeWidth={active ? 3.5 : 2.5}
                      strokeLinecap="round"
                      strokeDasharray="24 140"
                      animate={{ strokeDashoffset: [164, -164] }}
                      transition={{
                        duration: active ? 1.15 : 2.2,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: beam.delay,
                      }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Central Isometric 3D SaaS Motion Stage */}
          <div className="my-5 lg:my-0 flex justify-center relative z-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="w-full max-w-[840px] rounded-3xl bg-[#FAF7F2] border border-[#141820]/10 shadow-[0_18px_45px_rgba(9,30,66,0.08)] overflow-hidden"
            >
              <IntegrationsFlow3D isHighlighted={hoveredId !== null} />
            </motion.div>
          </div>

          {/* Bottom SVG Animated Data-Flow Beams (Desktop) */}
          <div className="hidden lg:block relative h-20 w-full -my-1 pointer-events-none" aria-hidden="true">
            <svg
              viewBox="0 0 1000 80"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="beamOrangeBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#E0631E" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#1668E3" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#1668E3" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              {[
                { x: 244, id: 'google-sheets', delay: 0.2 },
                { x: 500, id: 'google-calendar', delay: 0.7 },
                { x: 756, id: 'custom-api', delay: 1.2 },
              ].map((beam) => {
                const pathD = `M 500 0 C 500 40, ${beam.x} 36, ${beam.x} 80`;
                const active = hoveredId === beam.id;
                return (
                  <g key={beam.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={active ? '#E0631E' : '#141820'}
                      strokeOpacity={active ? 0.45 : 0.12}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <motion.path
                      d={pathD}
                      fill="none"
                      stroke="url(#beamOrangeBottom)"
                      strokeWidth={active ? 3.5 : 2.5}
                      strokeLinecap="round"
                      strokeDasharray="24 140"
                      animate={{ strokeDashoffset: [164, -164] }}
                      transition={{
                        duration: active ? 1.15 : 2.2,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: beam.delay,
                      }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Bottom Row: 3 Integration Cards */}
          <div className="max-w-[900px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10">
            {BOTTOM_INTEGRATIONS.map((item, idx) => {
              const isHighlighted = hoveredId === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onOpenModal('integrations')}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  whileHover={{ y: -4 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 28,
                    delay: idx * 0.05,
                  }}
                  className={`group text-left bg-white rounded-2xl p-5 border transition-all cursor-pointer ${
                    isHighlighted
                      ? 'border-[#E0631E]/45 shadow-[0_16px_34px_rgba(224,99,30,0.14)]'
                      : 'border-[#141820]/8 shadow-[0_6px_20px_rgba(20,24,32,0.04)] hover:border-[#E0631E]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#141820]/6 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {item.icon}
                    </div>
                    <span className="text-[11px] font-medium text-[#525B6C]">
                      {item.role}
                    </span>
                  </div>
                  <div className="mt-4 font-display font-bold text-base text-[#141820] group-hover:text-[#E0631E] transition-colors">
                    {item.name}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA & Footnote */}
        <div className="mt-12 text-center space-y-4">
          <button
            type="button"
            onClick={() => onOpenModal('integrations')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#FAF7F2] text-[#141820] font-semibold text-sm border border-[#141820]/14 shadow-[0_2px_8px_rgba(20,24,32,0.04)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3]"
          >
            <span>More integrations →</span>
          </button>

          <p className="text-sm text-[#525B6C]">
            Exotel AgentStream, Sarvam AI, and AU Bank Mock CBS endpoints are integrated via FastAPI.
          </p>
        </div>
      </div>
    </section>
  );
};
