import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Minus } from 'lucide-react';
import type { ModalType } from './Navbar';

interface PricingSectionProps {
  onOpenModal: (modal: ModalType) => void;
}

interface FeatureRow {
  label: string;
  free: boolean;
  basic: boolean;
  popular: boolean;
}

const INCLUDED_FEATURES: FeatureRow[] = [
  { label: 'Inbound calls', free: true, basic: true, popular: true },
  { label: 'Instant lead calls', free: true, basic: true, popular: true },
  { label: 'Transcripts and tagged outcomes', free: true, basic: true, popular: true },
  { label: 'WhatsApp notifications', free: false, basic: true, popular: true },
  { label: 'Number provisioning and routing', free: false, basic: true, popular: true },
  { label: 'Bulk campaigns', free: false, basic: false, popular: true },
  { label: 'CRM sync', free: false, basic: false, popular: true },
  { label: 'Knowledge base', free: false, basic: false, popular: true },
  { label: 'Call analytics', free: false, basic: false, popular: true },
];

const USAGE_ROWS = [
  { label: 'AI employees', free: '1', basic: '2', popular: '10' },
  { label: 'Phone numbers', free: '1', basic: '1', popular: '5' },
  { label: 'Credits', free: '500, one-off', basic: '5,000 / month', popular: '20,000 / month' },
];

export const PricingSection: React.FC<PricingSectionProps> = ({
  onOpenModal,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const isAnnual = billingCycle === 'annual';
  const basicPrice = isAnnual ? '₹4,166' : '₹4,999';
  const popularPrice = isAnnual ? '₹12,499' : '₹14,999';

  return (
    <section
      id="pricing"
      className="py-20 sm:py-24 lg:py-28 bg-[#FAF7F2] border-t border-[#141820]/8"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="text-center max-w-3xl mx-auto"
        >
          <p className="text-xs font-bold tracking-[0.14em] text-[#E0631E] uppercase">
            PRICING
          </p>
          <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.14] tracking-tight text-[#141820] [text-wrap:balance]">
            One rate card. Three ways to start.
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-[1.65] text-[#525B6C]">
            Every plan runs on the same dashboard, with transcripts, tagged outcomes and the same voice catalogue. What changes is how many AI employees you run, how many lines they answer and the credits behind them.
          </p>
        </motion.div>

        {/* Interactive Toggle Pill: Monthly / Annual */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex items-center p-1 rounded-full bg-[#F2ECE1] border border-[#141820]/10"
          >
            {(['monthly', 'annual'] as const).map((mode) => {
              const active = billingCycle === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setBillingCycle(mode)}
                  aria-pressed={active}
                  className={`relative px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3] ${
                    active ? 'text-white' : 'text-[#525B6C] hover:text-[#141820]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="pricingBillingPill"
                      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#141820]"
                    />
                  )}
                  <span className="relative z-10">
                    {mode === 'monthly' ? 'Monthly' : 'Annual'}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-semibold text-[#E0631E]">
            Two months free · save 17%
          </span>
        </div>

        {/* 4-Column Comparison Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="mt-12 bg-white rounded-3xl border border-[#141820]/10 shadow-[0_14px_42px_rgba(9,30,66,0.06)] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              {/* Plan Headers */}
              <thead>
                <tr className="border-b border-[#141820]/8 align-top">
                  {/* Compare Column */}
                  <th className="w-[31%] p-6 sm:p-7 font-display font-semibold text-sm text-[#525B6C] align-bottom">
                    Compare
                  </th>

                  {/* FREE */}
                  <th className="w-[23%] p-6 sm:p-7 font-normal border-l border-[#141820]/8">
                    <div className="text-xs font-bold tracking-[0.12em] text-[#525B6C] uppercase">
                      FREE
                    </div>
                    <div className="mt-3 font-display font-extrabold text-3xl text-[#141820] tabular-nums">
                      ₹0
                    </div>
                    <p className="mt-2 text-sm text-[#525B6C] min-h-[40px]">
                      One line, end to end.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenModal('start-free')}
                      className="mt-5 w-full py-2.5 px-4 rounded-full bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#141820] border border-[#141820]/14 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Start free →
                    </button>
                  </th>

                  {/* BASIC */}
                  <th className="w-[23%] p-6 sm:p-7 font-normal border-l border-[#141820]/8">
                    <div className="text-xs font-bold tracking-[0.12em] text-[#525B6C] uppercase">
                      BASIC
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={basicPrice}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16 }}
                          className="font-display font-extrabold text-3xl text-[#141820] tabular-nums"
                        >
                          {basicPrice}
                        </motion.span>
                      </AnimatePresence>
                      <span className="text-sm font-medium text-[#525B6C] whitespace-nowrap">
                        / month
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#525B6C] min-h-[40px]">
                      A small team answering its first calls.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenModal('quote')}
                      className="mt-5 w-full py-2.5 px-4 rounded-full bg-white hover:bg-[#FAF7F2] text-[#141820] border border-[#141820]/14 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Request a quote →
                    </button>
                  </th>

                  {/* POPULAR (Highlighted with top #1668E3 accent bar & ★ BEST VALUE badge) */}
                  <th className="w-[23%] p-6 sm:p-7 font-normal border-l border-[#1668E3]/20 bg-[#1668E3]/[0.03] relative">
                    <div
                      aria-hidden="true"
                      className="absolute top-0 inset-x-0 h-1.5 bg-[#1668E3]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold tracking-[0.12em] text-[#1668E3] uppercase">
                        POPULAR
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-[#1668E3] text-white whitespace-nowrap">
                        ★ BEST VALUE
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={popularPrice}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16 }}
                          className="font-display font-extrabold text-3xl text-[#141820] tabular-nums"
                        >
                          {popularPrice}
                        </motion.span>
                      </AnimatePresence>
                      <span className="text-sm font-medium text-[#525B6C] whitespace-nowrap">
                        / month
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#525B6C] min-h-[40px]">
                      Campaigns across several lines.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenModal('quote')}
                      className="btn-shimmer mt-5 w-full py-2.5 px-4 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(22,104,227,0.28)] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Request a quote →
                    </button>
                  </th>
                </tr>
              </thead>

              {/* Feature Matrix: WHAT'S INCLUDED */}
              <tbody>
                <tr className="bg-[#FAF7F2]/85 border-b border-[#141820]/8">
                  <td
                    colSpan={4}
                    className="px-6 sm:px-7 py-3 text-[11px] font-bold tracking-[0.14em] text-[#525B6C] uppercase"
                  >
                    WHAT'S INCLUDED
                  </td>
                </tr>

                {INCLUDED_FEATURES.map((row) => (
                  <tr
                    key={row.label}
                    className="border-b border-[#141820]/6 hover:bg-[#FAF7F2]/45 transition-colors"
                  >
                    <td className="px-6 sm:px-7 py-3.5 text-sm font-medium text-[#141820]">
                      {row.label}
                    </td>
                    <td className="px-6 sm:px-7 py-3.5 border-l border-[#141820]/6 text-center">
                      <MatrixIndicator enabled={row.free} />
                    </td>
                    <td className="px-6 sm:px-7 py-3.5 border-l border-[#141820]/6 text-center">
                      <MatrixIndicator enabled={row.basic} />
                    </td>
                    <td className="px-6 sm:px-7 py-3.5 border-l border-[#1668E3]/15 bg-[#1668E3]/[0.02] text-center">
                      <MatrixIndicator enabled={row.popular} highlight />
                    </td>
                  </tr>
                ))}

                {/* Usage Matrix: EVERY MONTH */}
                <tr className="bg-[#FAF7F2]/85 border-b border-[#141820]/8">
                  <td
                    colSpan={4}
                    className="px-6 sm:px-7 py-3 text-[11px] font-bold tracking-[0.14em] text-[#525B6C] uppercase"
                  >
                    EVERY MONTH
                  </td>
                </tr>

                {USAGE_ROWS.map((row, idx) => (
                  <tr
                    key={row.label}
                    className={`${
                      idx < USAGE_ROWS.length - 1 ? 'border-b border-[#141820]/6' : ''
                    } hover:bg-[#FAF7F2]/45 transition-colors`}
                  >
                    <td className="px-6 sm:px-7 py-3.5 text-sm font-medium text-[#141820]">
                      {row.label}
                    </td>
                    <td className="px-6 sm:px-7 py-3.5 border-l border-[#141820]/6 text-center text-sm font-semibold text-[#141820] tabular-nums">
                      {row.free}
                    </td>
                    <td className="px-6 sm:px-7 py-3.5 border-l border-[#141820]/6 text-center text-sm font-semibold text-[#141820] tabular-nums">
                      {row.basic}
                    </td>
                    <td className="px-6 sm:px-7 py-3.5 border-l border-[#1668E3]/15 bg-[#1668E3]/[0.02] text-center text-sm font-bold text-[#1668E3] tabular-nums">
                      {row.popular}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const MatrixIndicator: React.FC<{ enabled: boolean; highlight?: boolean }> = ({
  enabled,
  highlight = false,
}) => {
  if (enabled) {
    return (
      <span
        aria-label="Included"
        className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
          highlight
            ? 'bg-[#1668E3]/12 text-[#1668E3]'
            : 'bg-[#1668E3]/10 text-[#1668E3]'
        }`}
      >
        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span aria-label="Not included" className="inline-flex items-center justify-center text-[#525B6C]/50">
      <Minus className="w-4 h-4" />
    </span>
  );
};
