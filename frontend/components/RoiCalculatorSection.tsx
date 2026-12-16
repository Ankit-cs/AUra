import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, IndianRupee, PhoneCall, ArrowRight } from 'lucide-react';
import type { ModalType } from './Navbar';

interface RoiCalculatorSectionProps {
  onOpenModal: (modal: ModalType) => void;
}

const PRESETS = [
  { label: 'Clinic Desk', calls: 120, duration: 3.5 },
  { label: 'D2C Support', calls: 400, duration: 4 },
  { label: 'Enterprise Sales', calls: 1000, duration: 5 },
];

export const RoiCalculatorSection: React.FC<RoiCalculatorSectionProps> = ({ onOpenModal }) => {
  const [dailyCalls, setDailyCalls] = useState<number>(250);
  const [avgDuration, setAvgDuration] = useState<number>(4);

  const metrics = useMemo(() => {
    const monthlyCalls = dailyCalls * 30;
    // Assume 82% of routine inbound/outbound calls handled end-to-end by AI
    const automatedCalls = monthlyCalls * 0.82;
    const hoursSaved = Math.round((automatedCalls * avgDuration) / 60);

    // Loaded voice agent ops cost ~ ₹360/hr saved net after AI voice minutes
    const estimatedSavingsInr = Math.round(hoursSaved * 360);
    // ~24% of calls in traditional teams arrive after hours or during peak queues
    const missedCallsRecovered = Math.round(monthlyCalls * 0.24);

    const formattedInr = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(estimatedSavingsInr);

    return {
      hoursSaved: hoursSaved.toLocaleString('en-IN'),
      formattedInr,
      missedCallsRecovered: missedCallsRecovered.toLocaleString('en-IN'),
    };
  }, [dailyCalls, avgDuration]);

  return (
    <section
      id="roi-calculator"
      className="relative py-20 lg:py-24 bg-[#FAF8F5] overflow-hidden border-t border-[#141820]/[0.06]"
    >
      {/* Subtle Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(29,99,237,0.08)_0%,rgba(224,99,30,0.06)_55%,transparent_75%)] blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#E0631E]">
            ROI &amp; Savings Calculator
          </div>
          <h2 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] tracking-tight text-[#141820] text-balance">
            See what automated calling saves every month
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-[1.6] text-[#525B6C]">
            Adjust your daily call volume and average talk time to estimate hours returned to your team and monthly savings in ₹.
          </p>
        </motion.div>

        {/* Floating Glass ROI Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="rounded-3xl bg-white/85 backdrop-blur-xl border border-[#141820]/[0.08] shadow-[0_26px_65px_rgba(9,30,66,0.1)] p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Sliders & Volume Presets */}
            <div className="lg:col-span-6 space-y-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-wider uppercase text-[#525B6C]">
                  Your Call Profile
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRESETS.map((preset) => {
                    const isSelected =
                      dailyCalls === preset.calls && avgDuration === preset.duration;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setDailyCalls(preset.calls);
                          setAvgDuration(preset.duration);
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#1D63ED] text-white'
                            : 'bg-[#F2ECE1] text-[#141820] hover:bg-[#EAE0D0]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slider 1: Daily Inbound/Outbound Calls */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-daily-calls"
                    className="text-sm sm:text-base font-semibold text-[#141820]"
                  >
                    Daily Inbound/Outbound Calls
                  </label>
                  <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#1D63ED] bg-[#1D63ED]/10 px-3 py-1 rounded-lg">
                    {dailyCalls.toLocaleString('en-IN')} calls/day
                  </span>
                </div>
                <input
                  id="roi-daily-calls"
                  type="range"
                  min={20}
                  max={2000}
                  step={10}
                  value={dailyCalls}
                  onChange={(e) => setDailyCalls(Number(e.target.value))}
                  className="w-full h-2.5 rounded-full bg-[#F2ECE1] accent-[#1D63ED] cursor-pointer"
                />
                <div className="flex justify-between text-xs font-mono tabular-nums text-[#525B6C]">
                  <span>20</span>
                  <span>1,000</span>
                  <span>2,000</span>
                </div>
              </div>

              {/* Slider 2: Average Call Duration (mins) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <label
                    htmlFor="roi-avg-duration"
                    className="text-sm sm:text-base font-semibold text-[#141820]"
                  >
                    Average Call Duration (mins)
                  </label>
                  <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#E0631E] bg-[#E0631E]/10 px-3 py-1 rounded-lg">
                    {avgDuration} mins
                  </span>
                </div>
                <input
                  id="roi-avg-duration"
                  type="range"
                  min={1}
                  max={15}
                  step={0.5}
                  value={avgDuration}
                  onChange={(e) => setAvgDuration(Number(e.target.value))}
                  className="w-full h-2.5 rounded-full bg-[#F2ECE1] accent-[#E0631E] cursor-pointer"
                />
                <div className="flex justify-between text-xs font-mono tabular-nums text-[#525B6C]">
                  <span>1 min</span>
                  <span>8 mins</span>
                  <span>15 mins</span>
                </div>
              </div>
            </div>

            {/* Right Column: Live Savings Readout + Start free CTA */}
            <div className="lg:col-span-6 rounded-2xl bg-[#091E42] text-white p-6 sm:p-7 shadow-[0_18px_45px_rgba(9,30,66,0.24)] flex flex-col justify-between gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2 min-w-0 rounded-xl bg-white/[0.08] border border-emerald-400/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <IndianRupee className="w-3.5 h-3.5 shrink-0" />
                      <span>Estimated Cost Savings</span>
                    </div>
                    <div className="text-xs text-slate-300">
                      Projected net monthly savings
                    </div>
                  </div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl font-mono tabular-nums text-emerald-300 tracking-tight">
                    {metrics.formattedInr}
                    <span className="text-xs sm:text-sm font-medium text-emerald-200/80 ml-1.5">
                      /mo
                    </span>
                  </div>
                </div>

                <div className="min-w-0 rounded-xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Monthly Agent Hours Saved</span>
                  </div>
                  <div className="mt-2.5 font-display font-extrabold text-xl sm:text-2xl font-mono tabular-nums text-white">
                    {metrics.hoursSaved}{' '}
                    <span className="text-xs sm:text-sm font-semibold text-slate-300">hrs</span>
                  </div>
                </div>

                <div className="min-w-0 rounded-xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                    <span>24/7 Missed-Call Recovery</span>
                  </div>
                  <div className="mt-2.5 font-display font-extrabold text-xl sm:text-2xl font-mono tabular-nums text-white">
                    {metrics.missedCallsRecovered}{' '}
                    <span className="text-xs sm:text-sm font-semibold text-slate-300">calls</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Includes multilingual inbound &amp; outbound resolution with zero missed after-hours calls.
                </p>

                <button
                  type="button"
                  onClick={() => onOpenModal('start-free')}
                  className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1D63ED] hover:bg-[#1653CC] text-white font-semibold text-sm sm:text-base shadow-[0_10px_26px_rgba(29,99,237,0.4)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D63ED]"
                >
                  <span>Start free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default RoiCalculatorSection;
