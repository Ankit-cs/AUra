import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Languages, Phone, UserCheck } from 'lucide-react';
import HeroReceptionCard, {
  HERO_ENVIRONMENTS,
  type EnvironmentKey,
} from './HeroReceptionCard';
import type { ModalType } from './Navbar';

interface HeroSectionProps {
  onOpenModal: (modal: ModalType) => void;
  onNavigate: (sectionId: string) => void;
}

const ENVIRONMENT_LIST = Object.entries(HERO_ENVIRONMENTS) as [
  EnvironmentKey,
  (typeof HERO_ENVIRONMENTS)[EnvironmentKey],
][];

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenModal, onNavigate }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedEnv, setSelectedEnv] = useState<EnvironmentKey>('Corporate');
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, shiftX: 0, shiftY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    setTilt({
      rotateX: -y * 6,
      rotateY: x * 6,
      shiftX: -x * 20,
      shiftY: -y * 16,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, shiftX: 0, shiftY: 0 });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden pt-8 pb-16 lg:pt-12 lg:pb-20 bg-[#091E42]"
    >
      {/* COMPLETE FULL-BLEED HERO BACKGROUND (Edge-to-Edge Reception Environment) */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${tilt.shiftX}px, ${tilt.shiftY}px, 0px) scale(1.06)`,
          transition: 'transform 0.22s ease-out',
        }}
        className="absolute -inset-6 pointer-events-none"
      >
        {ENVIRONMENT_LIST.map(([envKey, env]) => {
          const isActive = envKey === selectedEnv;
          return (
            <img
              key={envKey}
              src={env.src}
              alt={env.alt}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
      </div>

      {/* Measured Editorial Warm-Cream-to-Clear Contrast Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(250,247,242,0.95)_0%,rgba(250,247,242,0.88)_48%,rgba(9,30,66,0.34)_100%)] lg:bg-[linear-gradient(90deg,rgba(250,247,242,0.97)_0%,rgba(250,247,242,0.92)_38%,rgba(250,247,242,0.52)_58%,rgba(9,30,66,0.22)_100%)]"
      />

      {/* Subtle Bottom Blend into #FAF7F2 Content Canvas */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 pointer-events-none bg-gradient-to-t from-[#FAF7F2] via-[#FAF7F2]/55 to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Exact Copy, Clean Horizontal Trust Strip & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="lg:col-span-6 text-left"
          >
            {/* Top Announcement Pill */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#141820]/10 shadow-[0_2px_10px_rgba(20,24,32,0.06)] mb-6">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-[#E0631E] text-white">
                NEW
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#141820]">
                AUreka Track 3 · Multilingual Inbound Voice Agent
              </span>
            </div>

            {/* H1 Headline */}
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[52px] leading-[1.1] tracking-tight">
              <span className="block text-[#E0631E]">
                The Bank Call That
              </span>
              <span className="block text-[#141820] mt-1 lg:whitespace-nowrap">
                Just Listens.
              </span>
            </h1>

            {/* Subheadline */}
            <p className="mt-5 text-base sm:text-lg leading-[1.6] text-[#141820]/85 max-w-xl font-medium">
              Utha Lo · AU Bank holds natural conversations in English, Hindi, Hinglish, and Indian languages—answering product questions, fetching verified account details, and handing over to human teams with context.
            </p>

            {/* Clean Single-Row Horizontal Trust Strip below subheadline */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#141820]/80">
              <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Languages className="w-3.5 h-3.5 text-[#1668E3] shrink-0" />
                <span>English, Hindi &amp; Hinglish</span>
              </div>
              <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Phone className="w-3.5 h-3.5 text-[#E0631E] shrink-0" />
                <span>Policy-Gated Bank Actions</span>
              </div>
              <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <UserCheck className="w-3.5 h-3.5 text-[#1668E3] shrink-0" />
                <span>Warm Human Escalation</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('integrations')}
                className="btn-shimmer inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white font-semibold text-sm sm:text-base shadow-[0_8px_22px_rgba(22,104,227,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1668E3]"
              >
                Explore Architecture →
              </button>

              <button
                type="button"
                onClick={() => onNavigate('how-it-works')}
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-white/95 hover:bg-white text-[#141820] font-semibold text-sm sm:text-base border border-[#141820]/14 shadow-[0_4px_14px_rgba(20,24,32,0.08)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3]"
              >
                See 5-Move Flow →
              </button>
            </div>
          </motion.div>

          {/* Right Stage: Floating 3D Glass Orb & Controls over the Complete Background */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <HeroReceptionCard
              selectedEnv={selectedEnv}
              onSelectEnv={setSelectedEnv}
              tilt={tilt}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
