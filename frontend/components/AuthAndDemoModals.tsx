import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CheckCircle2,
  Search,
  ArrowRight,
  Lock,
  Mail,
  Building2,
  Phone,
  MessageSquare,
} from 'lucide-react';
import type { ModalType } from './Navbar';

interface AuthAndDemoModalsProps {
  activeModal: ModalType;
  onClose: () => void;
  onSwitchModal: (modal: ModalType) => void;
}

const ALL_INTEGRATIONS = [
  { name: 'WhatsApp', category: 'Messaging', status: 'Native Connector', description: 'Instant outbound trigger on incoming lead messages.' },
  { name: 'n8n', category: 'Automation', status: 'Verified Node', description: 'Automate multi-step workflows with call outcome triggers.' },
  { name: 'Meta', category: 'Lead Ads', status: 'Native Connector', description: 'Dial Facebook and Instagram Lead Form submissions in seconds.' },
  { name: 'Google Sheets', category: 'Spreadsheets', status: 'Two-Way Sync', description: 'Pull call lists and write structured outcomes back to rows.' },
  { name: 'Google Calendar', category: 'Scheduling', status: 'Live Booking', description: 'Book qualified meetings directly into team availability slots.' },
  { name: 'AiSensy', category: 'WhatsApp BSP', status: 'Verified Partner', description: 'Trigger follow-up WhatsApp templates immediately after call end.' },
  { name: 'Custom API', category: 'Developer', status: 'REST & Webhooks', description: 'Connect any internal endpoint, database, or custom CRM.' },
  { name: 'HubSpot', category: 'CRM', status: 'Two-Way Sync', description: 'Log transcripts, call recordings, and deal stage updates.' },
  { name: 'Salesforce', category: 'CRM', status: 'Enterprise Sync', description: 'Sync leads, tasks, and custom disposition objects automatically.' },
  { name: 'Zoho CRM', category: 'CRM', status: 'Native Connector', description: 'Route inbound and outbound call summaries to Zoho modules.' },
  { name: 'Twilio SIP', category: 'Telephony', status: 'BYO Carrier', description: 'Bring existing regional phone numbers via elastic SIP trunking.' },
  { name: 'Calendly', category: 'Scheduling', status: 'Live Booking', description: 'Send or confirm appointment slots during live voice calls.' },
];

const LEGAL_DOCS: Record<
  'privacy' | 'terms' | 'refund',
  { title: string; subtitle: string; body: string[] }
> = {
  privacy: {
    title: 'Privacy policy',
    subtitle: 'AOTMS Global Pvt. Ltd.',
    body: [
      'AOTMS Global Pvt. Ltd. processes call recordings, transcripts, and lead metadata solely to execute voice workflows configured by your workspace.',
      'Consent checks, regional retention windows, and role-based access controls are enforced prior to placing outbound calls or storing audio logs.',
      'For privacy inquiries or data deletion requests, contact ameen@aotms.com.',
    ],
  },
  terms: {
    title: 'Terms and conditions',
    subtitle: 'AOTMS Global Pvt. Ltd.',
    body: [
      'Workspaces must comply with applicable telecommunications, DND, and caller consent regulations in every region where calls are placed.',
      'Monthly and annual credit allotments renew per billing cycle; unused free one-off credits remain valid during evaluation.',
      'Questions about enterprise agreements can be directed to ameen@aotms.com or +91 80199 52233.',
    ],
  },
  refund: {
    title: 'Refund policy',
    subtitle: 'AOTMS Global Pvt. Ltd.',
    body: [
      'Annual and monthly subscriptions may be cancelled at any time prior to the next renewal date with no cancellation fees.',
      'If a billing error or duplicate charge occurs, contact ameen@aotms.com within 14 days for a full review and refund to the original payment method.',
    ],
  },
};

export const AuthAndDemoModals: React.FC<AuthAndDemoModalsProps> = ({
  activeModal,
  onClose,
  onSwitchModal,
}) => {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setError('');
    setSubmitted(false);
  }, [activeModal]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModal) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, onClose]);

  const isLeadFormModal =
    activeModal === 'start-free' ||
    activeModal === 'quote' ||
    activeModal === 'api-access' ||
    activeModal === 'talk-to-us';

  const isLegalModal =
    activeModal === 'privacy' ||
    activeModal === 'terms' ||
    activeModal === 'refund';

  const handleLeadFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!company.trim()) {
      setError('Please enter your company name.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const categories = ['All', 'Messaging', 'Automation', 'CRM', 'Scheduling', 'Developer'];
  const filteredIntegrations = ALL_INTEGRATIONS.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategory === 'All' ||
      item.category === selectedCategory ||
      (selectedCategory === 'Messaging' && item.category === 'WhatsApp BSP') ||
      (selectedCategory === 'Automation' && item.category === 'Lead Ads');
    return matchesSearch && matchesCat;
  });

  const getHeaderTitle = () => {
    switch (activeModal) {
      case 'start-free':
        return 'Start with AOTMS Global';
      case 'quote':
        return 'Request a quote';
      case 'api-access':
        return 'Request API access';
      case 'talk-to-us':
        return 'Talk to our team';
      case 'sign-in':
        return 'Sign in to AOTMS Global';
      case 'integrations':
        return 'Integrations Directory';
      case 'privacy':
      case 'terms':
      case 'refund':
        return LEGAL_DOCS[activeModal].title;
      default:
        return '';
    }
  };

  const getHeaderSubtitle = () => {
    switch (activeModal) {
      case 'start-free':
        return 'Launch your first multilingual AI voice agent with 500 free credits.';
      case 'quote':
        return 'Share your expected call volume and lines for Basic or Popular.';
      case 'api-access':
        return 'Get early credentials for outbound triggers and webhook payloads.';
      case 'talk-to-us':
        return 'Discuss your use case directly with AOTMS Global Pvt. Ltd.';
      case 'sign-in':
        return 'Access your live call logs, scripts, and connected tools.';
      case 'integrations':
        return 'Connect lead sources, calendars, spreadsheets, and webhooks.';
      case 'privacy':
      case 'terms':
      case 'refund':
        return LEGAL_DOCS[activeModal].subtitle;
      default:
        return '';
    }
  };

  return (
    <AnimatePresence>
      {activeModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#091E42]/55 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full bg-white rounded-3xl border border-[#141820]/10 shadow-[0_24px_60px_rgba(9,30,66,0.22)] overflow-hidden ${
              activeModal === 'integrations' ? 'max-w-2xl' : 'max-w-md'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#141820]/8 bg-[#FAF7F2]">
              <div>
                <h3 className="font-display font-bold text-lg text-[#141820]">
                  {getHeaderTitle()}
                </h3>
                <p className="text-xs text-[#525B6C] mt-0.5">
                  {getHeaderSubtitle()}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#525B6C] hover:text-[#141820] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {isLeadFormModal && (
                submitted ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1668E3]/10 text-[#1668E3] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-lg text-[#141820]">
                        Request received
                      </h4>
                      <p className="text-sm text-[#525B6C] mt-1 max-w-xs mx-auto">
                        We sent confirmation details to{' '}
                        <span className="font-medium text-[#141820]">{email}</span> for {company}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-full bg-[#1668E3] text-white text-sm font-semibold hover:bg-[#0F52BA] transition-colors cursor-pointer"
                    >
                      Back to page
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleLeadFormSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-[#141820] mb-1.5">
                        Work email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3] focus:ring-2 focus:ring-[#1668E3]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141820] mb-1.5">
                        Company name
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Acme Services Pvt. Ltd."
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3] focus:ring-2 focus:ring-[#1668E3]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141820] mb-1.5">
                        Phone number
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 80199 52233"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3] focus:ring-2 focus:ring-[#1668E3]/15"
                        />
                      </div>
                    </div>

                    {(activeModal === 'quote' || activeModal === 'api-access' || activeModal === 'talk-to-us') && (
                      <div>
                        <label className="block text-xs font-medium text-[#141820] mb-1.5">
                          Use case or notes (optional)
                        </label>
                        <div className="relative">
                          <MessageSquare className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-3" />
                          <textarea
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Inbound support, outbound lead qualification, or API webhooks..."
                            className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3] focus:ring-2 focus:ring-[#1668E3]/15 resize-none"
                          />
                        </div>
                      </div>
                    )}

                    {error && (
                      <p className="text-xs font-medium text-[#E0631E]">{error}</p>
                    )}

                    <button
                      type="submit"
                      className="btn-shimmer w-full py-2.5 px-5 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>
                        {activeModal === 'start-free' && 'Create free workspace'}
                        {activeModal === 'quote' && 'Submit quote request'}
                        {activeModal === 'api-access' && 'Request API access'}
                        {activeModal === 'talk-to-us' && 'Send message'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {activeModal === 'start-free' && (
                      <p className="text-center text-xs text-[#525B6C]">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => onSwitchModal('sign-in')}
                          className="font-semibold text-[#1668E3] hover:underline cursor-pointer"
                        >
                          Sign in
                        </button>
                      </p>
                    )}
                  </form>
                )
              )}

              {activeModal === 'sign-in' && (
                submitted ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1668E3]/10 text-[#1668E3] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-lg text-[#141820]">
                        Verification code sent
                      </h4>
                      <p className="text-sm text-[#525B6C] mt-1 max-w-xs mx-auto">
                        Check <span className="font-medium text-[#141820]">{email}</span> for your one-time sign-in link.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-full bg-[#1668E3] text-white text-sm font-semibold hover:bg-[#0F52BA] transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignInSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-[#141820] mb-1.5">
                        Work email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3] focus:ring-2 focus:ring-[#1668E3]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141820] mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3] focus:ring-2 focus:ring-[#1668E3]/15"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-xs font-medium text-[#E0631E]">{error}</p>
                    )}

                    <button
                      type="submit"
                      className="btn-shimmer w-full py-2.5 px-5 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Sign in
                    </button>

                    <p className="text-center text-xs text-[#525B6C]">
                      New to AOTMS Global?{' '}
                      <button
                        type="button"
                        onClick={() => onSwitchModal('start-free')}
                        className="font-semibold text-[#1668E3] hover:underline cursor-pointer"
                      >
                        Start free →
                      </button>
                    </p>
                  </form>
                )
              )}

              {activeModal === 'integrations' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#525B6C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search integrations (e.g., WhatsApp, HubSpot, REST)..."
                        className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-[#141820]/15 bg-[#FAF7F2]/50 focus:bg-white focus:outline-none focus:border-[#1668E3]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-[#1668E3] text-white'
                            : 'bg-[#FAF7F2] text-[#525B6C] hover:text-[#141820]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                    {filteredIntegrations.map((item) => (
                      <div
                        key={item.name}
                        className="p-3.5 rounded-2xl border border-[#141820]/10 bg-[#FAF7F2]/40 hover:bg-white hover:border-[#1668E3]/30 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-semibold text-sm text-[#141820]">
                            {item.name}
                          </span>
                          <span className="text-[11px] font-medium text-[#525B6C]">
                            {item.category} · {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#525B6C] mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    ))}
                    {filteredIntegrations.length === 0 && (
                      <div className="col-span-2 py-8 text-center text-sm text-[#525B6C]">
                        No integrations matched "{searchQuery}". Use Custom API or webhooks for any REST endpoint.
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#141820]/8 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#525B6C]">
                      Need a custom webhook or SIP trunk setup?
                    </span>
                    <button
                      type="button"
                      onClick={() => onSwitchModal('api-access')}
                      className="px-4 py-2 rounded-full bg-[#1668E3] hover:bg-[#0F52BA] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Request API access →
                    </button>
                  </div>
                </div>
              )}

              {isLegalModal && activeModal && (
                <div className="space-y-4">
                  {LEGAL_DOCS[activeModal as 'privacy' | 'terms' | 'refund'].body.map((para, idx) => (
                    <p key={idx} className="text-sm text-[#525B6C] leading-relaxed">
                      {para}
                    </p>
                  ))}
                  <div className="pt-3 border-t border-[#141820]/8 flex justify-end">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2 rounded-full bg-[#091E42] text-white text-xs font-semibold hover:bg-[#1668E3] transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
