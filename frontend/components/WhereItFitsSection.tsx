import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PhoneCall, Sparkles } from 'lucide-react';

type FitTabId = 'new-leads' | 'old-lists' | 'incoming-calls';

interface FitTabContent {
  id: FitTabId;
  label: string;
  heading: string;
  body: string;
}

const FIT_TABS: FitTabContent[] = [
  {
    id: 'new-leads',
    label: 'New leads',
    heading: 'Reach a new lead while the interest is still warm.',
    body: 'Leads that arrive from a form or an advertisement can be called by an AI employee without waiting for a free human.',
  },
  {
    id: 'old-lists',
    label: 'Old lists',
    heading: 'Re-engage dormant enquiries without tying up your reps.',
    body: 'Upload past CRM exports or cold spreadsheets to qualify renewed interest, update contact status, and pass warm buyers back to your sales desk.',
  },
  {
    id: 'incoming-calls',
    label: 'Incoming calls',
    heading: 'Answer every inbound ring in seconds, day or night.',
    body: 'Greet callers in their preferred language, resolve routine requests or capture intake details, and route complex cases directly to a specialist.',
  },
];

const INDUSTRIES = [
  'Real estate',
  'Education',
  'Healthcare',
  'Automobile',
  'Financial services',
  'Local services',
] as const;

type IndustryName = (typeof INDUSTRIES)[number];

const INDUSTRY_SAMPLES: Record<IndustryName, Record<FitTabId, string>> = {
  'Real estate': {
    'new-leads': 'Sample call · "Hi, saw your 3BHK enquiry—would Saturday 11 AM work for a site visit?"',
    'old-lists': 'Sample call · "Checking if you are still looking in Whitefield—new inventory opened this week."',
    'incoming-calls': 'Sample call · "Thanks for calling Horizon Realty—are you calling about leasing or a new purchase?"',
  },
  Education: {
    'new-leads': 'Sample call · "Thanks for downloading the brochure—shall I book a 15-minute counsellor call?"',
    'old-lists': 'Sample call · "Admissions for the Autumn cohort close Friday—would you like fee details?"',
    'incoming-calls': 'Sample call · "Hello from Meridian Academy—I can share eligibility steps or connect admissions."',
  },
  Healthcare: {
    'new-leads': 'Sample call · "Confirming your consultation request—morning or evening slots work better?"',
    'old-lists': 'Sample call · "It has been 6 months since your last dental check-up—want to reserve a slot?"',
    'incoming-calls': 'Sample call · "City Care Clinic speaking—are you calling to book, reschedule, or check reports?"',
  },
  Automobile: {
    'new-leads': 'Sample call · "Your test-drive request is ready—which showroom location suits you best?"',
    'old-lists': 'Sample call · "Your vehicle service interval is coming up—shall I lock in a pickup slot?"',
    'incoming-calls': 'Sample call · "Welcome to Apex Motors—I can connect service tracking or schedule a test drive."',
  },
  'Financial services': {
    'new-leads': 'Sample call · "Following up on your business loan check—let us confirm your eligibility details."',
    'old-lists': 'Sample call · "Updated term renewal rates are available—want a quick breakdown from an advisor?"',
    'incoming-calls': 'Sample call · "Thank you for calling—verify your registered number and I will pull up your request."',
  },
  'Local services': {
    'new-leads': 'Sample call · "Got your home inspection request—can our technician visit tomorrow at 10 AM?"',
    'old-lists': 'Sample call · "Annual maintenance plans are open for renewal—would you like your quote sent on WhatsApp?"',
    'incoming-calls': 'Sample call · "Hi there—share your pincode and service needed, and I will confirm availability."',
  },
};

export const WhereItFitsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<FitTabId>('new-leads');
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryName>('Real estate');

  const currentTab = FIT_TABS.find((t) => t.id === activeTab) || FIT_TABS[0];

  return (
    <section
      id="where-it-fits"
      className="py-20 sm:py-24 lg:py-28 bg-[#FAF7F2] border-t border-[#141820]/8"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="text-center max-w-3xl mx-auto"
        >
          <p className="text-xs font-bold tracking-[0.14em] text-[#E0631E] uppercase">
            WHERE IT FITS
          </p>
          <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.14] tracking-tight text-[#141820] [text-wrap:balance]">
            New leads, old lists, incoming calls. One system.
          </h2>
        </motion.div>

        {/* Interactive Pill Tabs with layoutId active transition */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Use case categories"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-[#F2ECE1] border border-[#141820]/8"
          >
            {FIT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3] ${
                    isActive ? 'text-white' : 'text-[#525B6C] hover:text-[#141820]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="whereItFitsActivePill"
                      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#1668E3] shadow-[0_4px_14px_rgba(22,104,227,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Card (#F2ECE1 background, rounded-2xl) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="mt-8 rounded-2xl bg-[#F2ECE1] border border-[#141820]/8 p-6 sm:p-10 lg:p-12"
        >
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTab.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  <h3 className="font-display font-bold text-2xl sm:text-3xl leading-[1.2] tracking-tight text-[#141820] [text-wrap:balance]">
                    {currentTab.heading}
                  </h3>
                  <p className="mt-4 text-base leading-[1.65] text-[#525B6C]">
                    {currentTab.body}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: INDUSTRY TEMPLATES */}
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.12em] text-[#525B6C] uppercase">
                INDUSTRY TEMPLATES
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {INDUSTRIES.map((industry) => {
                  const isSelected = selectedIndustry === industry;
                  return (
                    <motion.button
                      key={industry}
                      type="button"
                      onClick={() => setSelectedIndustry(industry)}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                      aria-pressed={isSelected}
                      className={`px-4 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3] ${
                        isSelected
                          ? 'bg-[#141820] text-white border-[#141820] shadow-[0_6px_16px_rgba(20,24,32,0.14)]'
                          : 'bg-white text-[#141820] border-[#141820]/10 hover:border-[#1668E3]/40'
                      }`}
                    >
                      {industry}
                    </motion.button>
                  );
                })}
              </div>

              {/* Subtle interactive sample call badge */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selectedIndustry}-${activeTab}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="mt-5 rounded-xl bg-white/90 border border-[#141820]/10 px-4 py-3 flex items-start gap-3 shadow-[0_2px_10px_rgba(20,24,32,0.03)]"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#E0631E]/12 text-[#E0631E] flex items-center justify-center shrink-0 mt-0.5">
                    <PhoneCall className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1668E3]">
                      <Sparkles className="w-3 h-3" />
                      <span>{selectedIndustry} · {currentTab.label}</span>
                    </div>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#141820] leading-relaxed">
                      {INDUSTRY_SAMPLES[selectedIndustry][activeTab]}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
