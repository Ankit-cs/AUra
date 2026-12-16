import React from 'react';
import { motion } from 'motion/react';
import { PhoneForwarded, RotateCw, ShieldCheck, GitMerge } from 'lucide-react';

const BUILT_IN_ITEMS = [
  {
    title: 'Deterministic Policy Gate',
    description:
      'The AI talks; the Policy Gate decides. Authentication tiers and bank rules cannot be bypassed by prompt injection.',
    icon: <ShieldCheck className="w-5 h-5 text-[#1668E3]" />,
    badgeBg: 'bg-[#1668E3]/10',
  },
  {
    title: 'DTMF Keypad Fallback',
    description:
      'On noisy 2G/3G lines, structured slots like OTP or card last-4 automatically switch to DTMF keypad capture.',
    icon: <RotateCw className="w-5 h-5 text-[#E0631E]" />,
    badgeBg: 'bg-[#E0631E]/10',
  },
  {
    title: 'Inline PII Scrubbing & Masking',
    description:
      'Never requests PINs or CVVs. Masks 12–16 digit account and card numbers before logging or speaking aloud.',
    icon: <PhoneForwarded className="w-5 h-5 text-[#1668E3]" />,
    badgeBg: 'bg-[#1668E3]/10',
  },
  {
    title: 'Hash-Chained Audit Ledger',
    description:
      'Every turn, intent, confirmation, tool outcome, and escalation is recorded to an immutable audit trail.',
    icon: <GitMerge className="w-5 h-5 text-[#E0631E]" />,
    badgeBg: 'bg-[#E0631E]/10',
  },
];

export const BuiltInSection: React.FC = () => {
  return (
    <section
      id="solutions"
      className="py-20 sm:py-24 lg:py-28 bg-[#EAE0D0] border-t border-[#141820]/8"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-bold tracking-[0.14em] text-[#E0631E] uppercase">
            BANKING SAFEGUARDS
          </p>
          <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.14] tracking-tight text-[#141820] [text-wrap:balance]">
            Security, controls &amp; auditability built in.
          </h2>
        </motion.div>

        {/* 2x2 Bento Grid with Staggered Reveal */}
        <div className="mt-12 grid md:grid-cols-2 gap-6">
          {BUILT_IN_ITEMS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              whileHover={{ y: -4 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 28,
                delay: idx * 0.08,
              }}
              className="bg-white rounded-2xl p-7 sm:p-8 border border-[#141820]/8 shadow-[0_6px_22px_rgba(20,24,32,0.04)] hover:shadow-[0_18px_40px_rgba(9,30,66,0.1)] transition-shadow"
            >
              <div
                className={`w-12 h-12 rounded-2xl ${item.badgeBg} flex items-center justify-center`}
              >
                {item.icon}
              </div>
              <h3 className="mt-5 font-display font-bold text-xl text-[#141820]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-base leading-[1.65] text-[#525B6C]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
