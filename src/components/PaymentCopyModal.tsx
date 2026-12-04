import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Copy, 
  Check, 
  X, 
  CreditCard, 
  Smartphone, 
  Send, 
  Building2, 
  Search, 
  Sparkles,
  PhoneCall,
  User,
  Filter
} from 'lucide-react';

interface PaymentCopyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPitchModal?: () => void;
}

export interface PaymentTemplate {
  id: string;
  advisorName: string;
  banglaName: string;
  phone: string;
  provider: string;
  type: 'mobile' | 'bank';
  fullMessage: string;
  accentColor: string;
  isBank?: boolean;
  bankMeta?: {
    accountName: string;
    accountNo: string;
    routingNo: string;
    bankName: string;
    branch: string;
  };
}

export const PAYMENT_TEMPLATES: PaymentTemplate[] = [
  {
    id: 'rabita_payment',
    advisorName: 'Rabita',
    banglaName: 'রাবিতা',
    phone: '01320676761',
    provider: 'bKash / Nagad',
    type: 'mobile',
    fullMessage: 'আসসালামু আলাইকুম, আমি রাবিতা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01320676761 ধন্যবাদ।',
    accentColor: 'rose'
  },
  {
    id: 'tahshin_payment',
    advisorName: 'Tahshin',
    banglaName: 'তাহ্শিন',
    phone: '01778336887',
    provider: 'bKash / Nagad',
    type: 'mobile',
    fullMessage: 'আসসালামু আলাইকুম, আমি তাহ্শিন  ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01778336887 ধন্যবাদ।',
    accentColor: 'sky'
  },
  {
    id: 'setu_payment',
    advisorName: 'Setu',
    banglaName: 'সেতু',
    phone: '01304167422',
    provider: 'bKash / Nagad',
    type: 'mobile',
    fullMessage: 'আসসালামু আলাইকুম, আমি সেতু  ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01304167422  ধন্যবাদ।',
    accentColor: 'emerald'
  },
  {
    id: 'anisa_payment',
    advisorName: 'Anisa',
    banglaName: 'আনিসা',
    phone: '01601388897',
    provider: 'bKash / Nagad',
    type: 'mobile',
    fullMessage: 'আসসালামু আলাইকুম, আমি আনিসা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01601388897 ধন্যবাদ।',
    accentColor: 'purple'
  },
  {
    id: 'mayida_payment',
    advisorName: 'Mayida',
    banglaName: 'মায়িদা',
    phone: '01756089829',
    provider: 'bKash / Nagad',
    type: 'mobile',
    fullMessage: 'আসসালামু আলাইকুম, আমি মায়িদা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ বা নগদ করুন এই নাম্বারে 01756089829 ধন্যবাদ।',
    accentColor: 'amber'
  },
  {
    id: 'city_bank_shaikat',
    advisorName: 'City Bank (Shaikat)',
    banglaName: 'সিটি ব্যাংক (শৈকত)',
    phone: '2303373444001',
    provider: 'City Bank Transfer',
    type: 'bank',
    fullMessage: 'কাঙ্ক্ষিত কোর্সে ভর্তি হতে ব্যাংকের মাধ্যমে টাকা পাঠাতে পারেন এই একাউন্টে। A/C Name: Md. Estiak Hossain Shaikat A/C No : 2303373444001 Routing Number 225264300 City Bank, Shyamoli Branch Thank You.',
    accentColor: 'indigo',
    isBank: true,
    bankMeta: {
      accountName: 'Md. Estiak Hossain Shaikat',
      accountNo: '2303373444001',
      routingNo: '225264300',
      bankName: 'City Bank',
      branch: 'Shyamoli Branch'
    }
  }
];

export const PaymentCopyModal: React.FC<PaymentCopyModalProps> = ({ isOpen, onClose, onOpenPitchModal }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'mobile' | 'bank'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'message' | 'number' | null>(null);

  const filteredTemplates = useMemo(() => {
    return PAYMENT_TEMPLATES.filter((tmpl) => {
      const matchType = typeFilter === 'all' || tmpl.type === typeFilter;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchType;
      const matchSearch =
        tmpl.advisorName.toLowerCase().includes(q) ||
        tmpl.banglaName.toLowerCase().includes(q) ||
        tmpl.phone.includes(q) ||
        tmpl.provider.toLowerCase().includes(q) ||
        (tmpl.bankMeta && (
          tmpl.bankMeta.accountName.toLowerCase().includes(q) ||
          tmpl.bankMeta.bankName.toLowerCase().includes(q) ||
          tmpl.bankMeta.branch.toLowerCase().includes(q) ||
          tmpl.bankMeta.routingNo.includes(q)
        ));
      return matchType && matchSearch;
    });
  }, [searchQuery, typeFilter]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleCopy = async (text: string, id: string, type: 'message' | 'number') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
    setCopiedId(id);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedId(null);
      setCopiedType(null);
    }, 2000);
  };

  const getWhatsAppLink = (text: string) => {
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Messages and Payment Hub"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl max-w-4xl w-full p-5 sm:p-7 shadow-2xl relative space-y-6 my-6 max-h-[92vh] flex flex-col overflow-hidden"
          >
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 dark:border-white/[0.08] pb-4 shrink-0">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white tracking-tight">
                    Quick Messages &amp; Payment Hub
                  </h2>
                  <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300">
                    6 Verified Accounts
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                  1-Click copy formatted Bengali payment messages and bank details for students
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              {onOpenPitchModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPitchModal();
                  }}
                  className="h-8 px-3 rounded-xl bg-[#FAF9F6] hover:bg-stone-100 dark:bg-[#181D28] dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Switch to Defined Call Pitch Playbook"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-rose-500" />
                  <span>Call Pitch Playbook</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-[#181D28] transition-colors cursor-pointer"
                title="Close Modal (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Distinct Search & Quick Filter Strip */}
          <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-3 sm:p-3.5 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search advisor by name (Rabita, Tahshin...), number, or bank..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--brand-primary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`h-8 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  typeFilter === 'all'
                    ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                    : 'bg-white dark:bg-[#0F131B] text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                All (6)
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('mobile')}
                className={`h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  typeFilter === 'mobile'
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'bg-white dark:bg-[#0F131B] text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                <Smartphone className={`w-3 h-3 ${typeFilter === 'mobile' ? 'text-white' : 'text-rose-500'}`} />
                <span>bKash / Nagad (5)</span>
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('bank')}
                className={`h-8 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  typeFilter === 'bank'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-white dark:bg-[#0F131B] text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                <Building2 className={`w-3 h-3 ${typeFilter === 'bank' ? 'text-white' : 'text-indigo-500'}`} />
                <span>City Bank (1)</span>
              </button>
            </div>
          </div>

          {/* Contact / Template Cards Grid with Clear Visual Division */}
          <div className="overflow-y-auto space-y-4 flex-1 pr-1">
            {filteredTemplates.length === 0 ? (
              <div className="p-8 text-center bg-[#FAF9F6] dark:bg-[#181D28] rounded-2xl border border-stone-200/80 dark:border-white/[0.08]">
                <Search className="w-8 h-8 text-stone-400 dark:text-slate-500 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-bold text-stone-700 dark:text-slate-300">No payment templates match "{searchQuery}"</p>
                <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">Try clearing the search query or changing the filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTemplates.map((tmpl) => {
                  const isMessageCopied = copiedId === tmpl.id && copiedType === 'message';
                  const isNumberCopied = copiedId === tmpl.id && copiedType === 'number';

                  return (
                    <div 
                      key={tmpl.id}
                      className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-stone-300 dark:hover:border-white/15 transition-colors"
                    >
                      {/* Contact Identity Header */}
                      <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/[0.08] pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                            tmpl.isBank
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60'
                          }`}>
                            {tmpl.isBank ? <Building2 className="w-4 h-4" /> : tmpl.advisorName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-stone-900 dark:text-white leading-tight">
                              {tmpl.advisorName}
                            </h3>
                            <span className="text-xs text-stone-500 dark:text-slate-400 font-sans">
                              {tmpl.banglaName}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[10px] font-mono px-2.5 py-1 rounded-lg font-semibold border ${
                          tmpl.isBank
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
                        }`}>
                          {tmpl.provider}
                        </span>
                      </div>

                      {/* Number Display with Distinct Copy Target */}
                      <div className="bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] text-stone-400 dark:text-slate-400 uppercase font-semibold tracking-wider">
                            {tmpl.isBank ? 'City Bank Account Number' : 'bKash / Nagad Number'}
                          </p>
                          <p className="text-base font-mono font-bold text-stone-900 dark:text-white tracking-wider truncate tabular-nums">
                            {tmpl.phone}
                          </p>
                        </div>

                        {/* Enlarged Number Copy Button */}
                        <button
                          type="button"
                          onClick={() => handleCopy(tmpl.phone, tmpl.id, 'number')}
                          className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border shrink-0 ${
                            isNumberCopied
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-[#FAF9F6] hover:bg-stone-100 text-stone-700 dark:bg-[#181D28] dark:hover:bg-white/[0.06] dark:text-slate-200 border-stone-200/80 dark:border-white/[0.08]'
                          }`}
                          title="Copy phone/account number only"
                        >
                          {isNumberCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                              <span>Copied No!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                              <span>Copy No.</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Bank Transfer Detailed Breakdown (if Bank) */}
                      {tmpl.bankMeta && (
                        <div className="bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 rounded-xl p-3 text-xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Account Name</span>
                            <span className="font-bold text-slate-900 dark:text-white text-right">{tmpl.bankMeta.accountName}</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Routing Number</span>
                            <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 text-xs">{tmpl.bankMeta.routingNo}</span>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-indigo-200/60 dark:border-indigo-900/50 text-[11px]">
                            <span className="text-slate-700 dark:text-slate-300 font-semibold">{tmpl.bankMeta.bankName}</span>
                            <span className="text-slate-500 dark:text-slate-400 font-medium">{tmpl.bankMeta.branch}</span>
                          </div>
                        </div>
                      )}

                      {/* Bengali Message Text Preview Container */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-stone-400 dark:text-slate-400 uppercase font-semibold tracking-wider">
                          Ready-to-Send Bengali Message
                        </label>
                        <div className="bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3.5 text-xs text-stone-800 dark:text-slate-200 leading-relaxed font-sans select-all min-h-[64px]">
                          {tmpl.fullMessage}
                        </div>
                      </div>

                      {/* Large Clickable Target Action Buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(tmpl.fullMessage, tmpl.id, 'message')}
                          className={`flex-1 h-11 sm:h-12 px-5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                              isMessageCopied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-stone-900 hover:bg-stone-800 text-white dark:bg-[var(--brand-primary)] dark:hover:bg-[var(--brand-primary-hover)] dark:text-white'
                          }`}
                          title="Click to copy full message template to clipboard"
                        >
                          {isMessageCopied ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" />
                              <span>Copied Full Message!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Full Message</span>
                            </>
                          )}
                        </button>

                        <a
                          href={getWhatsAppLink(tmpl.fullMessage)}
                          target="_blank"
                          rel="noreferrer"
                          className="h-11 sm:h-12 w-11 sm:w-12 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0"
                          title="Share directly via WhatsApp"
                        >
                          <Send className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick-Copy Strip at the Bottom */}
          <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0">
            <span className="text-stone-800 dark:text-slate-200 font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>Quick-Copy Numbers:</span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {PAYMENT_TEMPLATES.map((tmpl) => {
                const isQuickCopied = copiedId === tmpl.id && copiedType === 'number';
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleCopy(tmpl.phone, tmpl.id, 'number')}
                    className={`h-8 px-3 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer border flex items-center gap-1.5 ${
                      isQuickCopied
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white hover:bg-stone-100 dark:bg-[#0F131B] dark:hover:bg-white/[0.06] text-stone-700 dark:text-slate-200 border-stone-200/80 dark:border-white/[0.08]'
                    }`}
                  >
                    {isQuickCopied ? (
                      <Check className="w-3 h-3 stroke-[3]" />
                    ) : (
                      <span className="text-stone-400 dark:text-slate-400 font-sans font-normal">{tmpl.advisorName}:</span>
                    )}
                    <span>{tmpl.phone}</span>
                  </button>
                );
              })}
            </div>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
