import React from 'react';
import { motion } from 'motion/react';
import { Mail, Phone } from 'lucide-react';
import { AotmsLogoMark } from './Navbar';
import type { ModalType } from './Navbar';

interface FooterSectionProps {
  onOpenModal: (modal: ModalType) => void;
  onNavigate: (sectionId: string) => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  onOpenModal,
  onNavigate,
}) => {
  return (
    <footer className="relative overflow-hidden bg-[#091E42] text-white">
      {/* Subtle animated radial ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(22,104,227,0.28)_0%,rgba(22,104,227,0)_70%)]"
        />
        <motion.div
          animate={{ scale: [1.05, 0.96, 1.05], opacity: [0.22, 0.36, 0.22] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-20 right-1/6 w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(224,99,30,0.2)_0%,rgba(224,99,30,0)_70%)]"
        />
      </div>

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="pt-20 pb-16 sm:pt-24 sm:pb-20 border-b border-white/10 text-center max-w-3xl mx-auto"
        >
          <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] tracking-tight text-white [text-wrap:balance]">
            Multilingual banking support that just listens.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-white/75 leading-relaxed">
            Built for AUreka Track 3 · AU Small Finance Bank (Simulated Integration).
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenModal('start-free')}
              className="btn-shimmer px-7 py-3.5 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white text-sm sm:text-base font-semibold shadow-[0_10px_28px_rgba(22,104,227,0.35)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Start free →
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('talk-to-us')}
              className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/16 text-white text-sm sm:text-base font-semibold border border-white/20 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Talk to us →
            </button>
          </div>
        </motion.div>

        {/* Footer Columns */}
        <div className="py-14 sm:py-16 grid grid-cols-2 md:grid-cols-6 gap-10">
          {/* Col 1: Brand, Tagline, Email, Phone */}
          <div className="col-span-2">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('hero');
              }}
              className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg"
            >
              <AotmsLogoMark className="w-7 h-7 shrink-0" />
              <span className="font-display font-bold text-sm sm:text-[15px] tracking-tight text-white whitespace-nowrap">
                UTHA LO · AU BANK
              </span>
            </a>

            <p className="mt-4 text-sm text-white/70 leading-relaxed max-w-xs">
              Multilingual AI inbound voice agent for AU Small Finance Bank.
            </p>

            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href="mailto:support@uthalo-au.demo"
                className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#E0631E] shrink-0" />
                <span>ameen@aotms.com</span>
              </a>
              <a
                href="tel:+918019952233"
                className="flex items-center gap-2 text-white/80 hover:text-white transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#1668E3] shrink-0" />
                <span>+91 80199 52233</span>
              </a>
            </div>
          </div>

          {/* PRODUCT */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/55 uppercase">
              PRODUCT
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('hero')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Inbound
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Campaigns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('where-it-fits')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Instant Leads
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Pricing
                </button>
              </li>
            </ul>
          </div>

          {/* SOLUTIONS */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/55 uppercase">
              SOLUTIONS
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('solutions')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Solutions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('integrations')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Revenue systems
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('where-it-fits')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Industries
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('hero')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Languages
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('talk-to-us')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Questions
                </button>
              </li>
            </ul>
          </div>

          {/* RESOURCES */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/55 uppercase">
              RESOURCES
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Blog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('where-it-fits')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Glossary
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Comparisons
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('solutions')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  City coverage
                </button>
              </li>
            </ul>
          </div>

          {/* COMPANY */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.14em] text-white/55 uppercase">
              COMPANY
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('hero')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('talk-to-us')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('start-free')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Start free
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-7 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>© 2026 Utha Lo · AU Small Finance Bank (AUreka Track 3 Simulated Prototype).</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenModal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms and conditions
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('refund')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Refund policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
