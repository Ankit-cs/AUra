import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  User,
  Menu,
  X,
  PhoneIncoming,
  PhoneOutgoing,
  Languages,
  GitBranch,
  BookOpen,
  FileText,
  Webhook,
  Code2,
  Terminal,
  ShieldCheck,
} from 'lucide-react';

export type ModalType =
  | 'start-free'
  | 'sign-in'
  | 'integrations'
  | 'quote'
  | 'api-access'
  | 'talk-to-us'
  | 'privacy'
  | 'terms'
  | 'refund'
  | null;

interface NavbarProps {
  onOpenModal: (modal: ModalType) => void;
  onNavigate: (sectionId: string) => void;
}

interface DropdownItem {
  label: string;
  description: string;
  target: string;
  icon: React.ReactNode;
}

const DROPDOWN_MENUS: Record<'Product' | 'Resources' | 'Developers', DropdownItem[]> = {
  Product: [
    {
      label: 'Inbound Voice Agents',
      description: 'Answer support and qualification calls around the clock.',
      target: 'hero',
      icon: <PhoneIncoming className="w-4 h-4 text-[#1668E3]" />,
    },
    {
      label: 'Outbound Campaigns',
      description: 'Auto-dial lead lists with smart deduplication and pacing.',
      target: 'how-it-works',
      icon: <PhoneOutgoing className="w-4 h-4 text-[#E0631E]" />,
    },
    {
      label: 'Where It Fits',
      description: 'Reach new leads, old lists, and incoming calls.',
      target: 'where-it-fits',
      icon: <Languages className="w-4 h-4 text-[#1668E3]" />,
    },
    {
      label: 'CRM & Tool Sync',
      description: 'Push transcripts and outcomes into Sheets or your CRM.',
      target: 'integrations',
      icon: <GitBranch className="w-4 h-4 text-[#E0631E]" />,
    },
  ],
  Resources: [
    {
      label: 'How It Works',
      description: 'Three steps from a lead list to live voice conversations.',
      target: 'how-it-works',
      icon: <BookOpen className="w-4 h-4 text-[#1668E3]" />,
    },
    {
      label: 'Industry Templates',
      description: 'Flows for real estate, education, healthcare, and more.',
      target: 'where-it-fits',
      icon: <FileText className="w-4 h-4 text-[#E0631E]" />,
    },
    {
      label: 'Built-In Operations',
      description: 'Number provisioning, retries, consent checks, and handover.',
      target: 'solutions',
      icon: <ShieldCheck className="w-4 h-4 text-[#1668E3]" />,
    },
  ],
  Developers: [
    {
      label: 'Build on the Utha Lo API',
      description: 'Trigger calls and receive outcomes on a webhook.',
      target: 'developers',
      icon: <Webhook className="w-4 h-4 text-[#1668E3]" />,
    },
    {
      label: 'n8n & AiSensy Connectors',
      description: 'Drop-in nodes for automated lead capture pipelines.',
      target: 'integrations',
      icon: <Code2 className="w-4 h-4 text-[#E0631E]" />,
    },
    {
      label: 'Live Transcript Events',
      description: 'Stream call audio, captions, and handover triggers.',
      target: 'how-it-works',
      icon: <Terminal className="w-4 h-4 text-[#1668E3]" />,
    },
  ],
};

export const AotmsLogoMark: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <img
    src="/au-bank-logo.png"
    alt="AU Small Finance Bank"
    className={`rounded-md object-contain ${className}`}
  />
);

export const Navbar: React.FC<NavbarProps> = ({ onOpenModal, onNavigate }) => {
  const [openDropdown, setOpenDropdown] = useState<'Product' | 'Resources' | 'Developers' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLinkAction = (sectionId: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FAF7F2]/85 border-b border-[#141820]/8 transition-colors"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Left: Logo text + geometric blue/orange icon mark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkAction('hero');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3] rounded-lg py-1"
        >
          <AotmsLogoMark className="w-7 h-7 shrink-0" />
          <span className="font-display font-bold text-[14px] sm:text-[15px] tracking-tight text-[#141820] whitespace-nowrap shrink-0">
            UTHA LO · AU BANK
          </span>
        </a>

        {/* Center Links */}
        <nav className="hidden lg:flex items-center gap-2" aria-label="Primary navigation">
          {[
            ['Architecture', 'integrations'],
            ['How It Works', 'how-it-works'],
            ['Call Routing', 'routing'],
            ['Safeguards', 'solutions'],
          ].map(([label, target]) => (
            <a
              key={target}
              href={`#${target}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkAction(target);
              }}
              className="px-3.5 py-2 text-sm font-medium text-[#141820]/80 hover:text-[#141820] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1668E3]"
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkAction('hero')}
            className="btn-shimmer inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#1668E3] hover:bg-[#0F52BA] rounded-full shadow-[0_2px_8px_rgba(22,104,227,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1668E3]"
          >
            Test Live Agent →
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#141820] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden border-t border-[#141820]/8 bg-[#FAF7F2]/98 backdrop-blur-xl px-4 py-4 space-y-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleLinkAction('hero')}
                className="text-left px-3 py-2.5 rounded-xl bg-white border border-[#141820]/8 text-sm font-medium text-[#141820]"
              >
                Product
              </button>
              <button
                type="button"
                onClick={() => handleLinkAction('pricing')}
                className="text-left px-3 py-2.5 rounded-xl bg-white border border-[#141820]/8 text-sm font-medium text-[#141820]"
              >
                Pricing
              </button>
              <button
                type="button"
                onClick={() => handleLinkAction('solutions')}
                className="text-left px-3 py-2.5 rounded-xl bg-white border border-[#141820]/8 text-sm font-medium text-[#141820]"
              >
                Solutions
              </button>
              <button
                type="button"
                onClick={() => handleLinkAction('how-it-works')}
                className="text-left px-3 py-2.5 rounded-xl bg-white border border-[#141820]/8 text-sm font-medium text-[#141820]"
              >
                Resources
              </button>
              <button
                type="button"
                onClick={() => handleLinkAction('integrations')}
                className="col-span-2 text-left px-3 py-2.5 rounded-xl bg-white border border-[#141820]/8 text-sm font-medium text-[#141820]"
              >
                Developers
              </button>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenModal('sign-in');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#141820] bg-white border border-[#141820]/12 rounded-full"
              >
                <User className="w-3.5 h-3.5 text-[#525B6C]" />
                <span>Sign in</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenModal('start-free');
                }}
                className="flex-1 btn-shimmer inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#1668E3] rounded-full"
              >
                Start free →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const DropdownPanel: React.FC<{
  items: DropdownItem[];
  onSelect: (target: string) => void;
}> = ({ items, onSelect }) => (
  <motion.div
    initial={{ opacity: 0, y: 6, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 4, scale: 0.98 }}
    transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    className="absolute left-0 top-full pt-2 w-80 z-50"
  >
    <div className="bg-white rounded-2xl border border-[#141820]/10 shadow-[0_18px_40px_rgba(9,30,66,0.12)] p-2">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelect(item.target)}
          className="w-full text-left flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF7F2] transition-colors cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] group-hover:bg-white border border-[#141820]/6 flex items-center justify-center shrink-0 mt-0.5">
            {item.icon}
          </div>
          <div>
            <div className="text-sm font-semibold text-[#141820] group-hover:text-[#1668E3] transition-colors">
              {item.label}
            </div>
            <div className="text-xs text-[#525B6C] leading-snug mt-0.5">
              {item.description}
            </div>
          </div>
        </button>
      ))}
    </div>
  </motion.div>
);
