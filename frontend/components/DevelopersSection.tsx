import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import type { ModalType } from './Navbar';

interface DevelopersSectionProps {
  onOpenModal: (modal: ModalType) => void;
}

const API_HIGHLIGHTS = [
  'Create a call from your own application',
  'Receive outcomes and transcripts on a webhook',
  'Keep your CRM as the place your team works',
];

export const DevelopersSection: React.FC<DevelopersSectionProps> = ({
  onOpenModal,
}) => {
  return (
    <section
      id="developers"
      className="py-16 sm:py-20 lg:py-24 bg-[#FAF7F2]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="rounded-3xl bg-[#E6EEFE] border border-[#1668E3]/15 p-7 sm:p-10 lg:p-14"
        >
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.14em] text-[#1668E3] uppercase">
                DEVELOPERS
              </p>
              <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl leading-[1.14] tracking-tight text-[#141820] [text-wrap:balance]">
                Build on the AOTMS API.
              </h2>
              <p className="mt-4 text-base leading-[1.65] text-[#525B6C]">
                Trigger calls, receive outcomes and sync conversations into your own systems. API documentation will be published alongside the first release.
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onOpenModal('api-access')}
                  className="btn-shimmer inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white font-semibold text-sm shadow-[0_8px_20px_rgba(22,104,227,0.24)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1668E3]"
                >
                  Request API access →
                </button>
              </div>
            </div>

            {/* Right: 3 White Pill Cards with Orange Checkmarks sliding in sequentially */}
            <div className="lg:col-span-6 space-y-3.5">
              {API_HIGHLIGHTS.map((text, idx) => (
                <motion.div
                  key={text}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  whileHover={{ x: 4 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 28,
                    delay: idx * 0.1,
                  }}
                  className="flex items-center gap-3.5 bg-white rounded-full px-5 py-4 border border-[#1668E3]/12 shadow-[0_6px_18px_rgba(9,30,66,0.06)]"
                >
                  <span className="w-7 h-7 rounded-full bg-[#E0631E]/12 text-[#E0631E] flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <span className="text-sm sm:text-[15px] font-medium text-[#141820]">
                    {text}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
