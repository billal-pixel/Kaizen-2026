import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CallRecord, StationedAdvisor, VirtualAdvisor, TeamType } from '../types';
import { 
  PhoneCall, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Play, 
  Pause, 
  Clock, 
  Award, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Volume2, 
  Trash2, 
  Copy, 
  Check, 
  FileSpreadsheet,
  PhoneOutgoing,
  ShieldCheck,
  User,
  X,
  ExternalLink,
  MessageSquare,
  FileAudio,
  Folder,
  CreditCard,
  Globe
} from 'lucide-react';
import { EditorialIllustration } from './EditorialIllustration';

interface CallRecordsViewProps {
  records: CallRecord[];
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  onAddRecord: (record: Omit<CallRecord, 'id'>) => void;
  onDeleteRecord: (id: string) => void;
  onUpdateRecord?: (record: CallRecord) => void;
  onSelectAdvisor: (advisor: StationedAdvisor | VirtualAdvisor, type: TeamType) => void;
  onOpenPitchModal?: () => void;
  onShowToast?: (message: string, type?: 'success' | 'info' | 'warning') => void;
}

export const CallRecordsView: React.FC<CallRecordsViewProps> = ({
  records,
  stationedAdvisors,
  virtualAdvisors,
  onAddRecord,
  onDeleteRecord,
  onUpdateRecord,
  onSelectAdvisor,
  onOpenPitchModal,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [teamFilter, setTeamFilter] = useState<'all' | TeamType>('all');
  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>('all');
  const [callTypeFilter, setCallTypeFilter] = useState<string>('all');
  const [dispositionFilter, setDispositionFilter] = useState<string>('all');

  // Helper to detect URL type
  const isFolderUrl = (url?: string): boolean => {
    if (!url) return false;
    return url.includes('/folders/') || url.includes('/drive/folders/') || (url.includes('drive.google.com') && url.includes('folders'));
  };
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const [driveEmbedRecord, setDriveEmbedRecord] = useState<CallRecord | null>(null);
  const [editUrlInput, setEditUrlInput] = useState<string>('');
  const [isEditingUrl, setIsEditingUrl] = useState<boolean>(false);
  const [copiedPaymentTag, setCopiedPaymentTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPaymentMsg = async (text: string, tag: string, advisorLabel?: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedPaymentTag(tag);
      onShowToast?.(`Copied ${advisorLabel || tag} payment message`, 'success');
      setTimeout(() => setCopiedPaymentTag(null), 2000);
    } catch {
      onShowToast?.('Clipboard permission unavailable in browser', 'warning');
    }
  };

  useEffect(() => {
    if (driveEmbedRecord) {
      setEditUrlInput(driveEmbedRecord.recordingUrl || '');
      setIsEditingUrl(false);
    }
  }, [driveEmbedRecord]);

  useEffect(() => {
    if (!isModalOpen && !driveEmbedRecord) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (driveEmbedRecord) setDriveEmbedRecord(null);
        else if (isModalOpen) setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, driveEmbedRecord]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    teamFilter !== 'all' ||
    selectedAdvisorId !== 'all' ||
    callTypeFilter !== 'all' ||
    dispositionFilter !== 'all';

  const handleResetFilters = () => {
    setSearchTerm('');
    setTeamFilter('all');
    setSelectedAdvisorId('all');
    setCallTypeFilter('all');
    setDispositionFilter('all');
  };

  // Real Web Audio Tone Generator & Speech Synthesizer
  const playAudioSynthTone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(440, ctx.currentTime);
      osc2.frequency.setValueAtTime(880, ctx.currentTime);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn('Audio synth error:', e);
    }
  };

  const speakCallAuditNotes = (rec: CallRecord) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = `Call audit audio for ${rec.advisorName}. Customer: ${rec.customerName}. Disposition: ${rec.disposition}. Quality score: ${rec.qualityScore || 80} percent. Notes: ${rec.notes || 'No notes.'}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleTogglePlay = (rec: CallRecord) => {
    if (activePlayingId === rec.id) {
      setActivePlayingId(null);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      setActivePlayingId(rec.id);
      setPlaybackProgress(0);
      playAudioSynthTone();
      speakCallAuditNotes(rec);
    }
  };

  // New Record Form State
  const [newTeam, setNewTeam] = useState<TeamType>('stationed');
  const [newAdvisorId, setNewAdvisorId] = useState<string>('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCallType, setNewCallType] = useState<CallRecord['callType']>('Outbound Reach');
  const [newDurationMin, setNewDurationMin] = useState('03');
  const [newDurationSec, setNewDurationSec] = useState('45');
  const [newDisposition, setNewDisposition] = useState<CallRecord['disposition']>('Interested');
  const [newQualityScore, setNewQualityScore] = useState('92');
  const [newNotes, setNewNotes] = useState('');
  const [newRecordingUrl, setNewRecordingUrl] = useState('https://drive.google.com/drive/folders/1Q9HLlE66in1e5mkT5GA_sWDouogLM8yu?ths=true');

  // Audio simulation timer
  React.useEffect(() => {
    let interval: any;
    if (activePlayingId) {
      interval = setInterval(() => {
        setPlaybackProgress((prev) => {
          if (prev >= 100) {
            setActivePlayingId(null);
            return 0;
          }
          return prev + 5;
        });
      }, 400);
    } else {
      setPlaybackProgress(0);
    }
    return () => clearInterval(interval);
  }, [activePlayingId]);

  // Combine advisors for filtering
  const allAdvisors = useMemo(() => {
    return [
      ...stationedAdvisors.map((a) => ({ ...a, teamType: 'stationed' as TeamType })),
      ...virtualAdvisors.map((a) => ({ ...a, teamType: 'virtual' as TeamType })),
    ];
  }, [stationedAdvisors, virtualAdvisors]);

  // Filtered Call Records
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      // Team filter
      if (teamFilter !== 'all' && rec.team !== teamFilter) return false;
      // Advisor filter
      if (selectedAdvisorId !== 'all' && rec.advisorId !== selectedAdvisorId) return false;
      // Call type filter
      if (callTypeFilter !== 'all' && rec.callType !== callTypeFilter) return false;
      // Disposition filter
      if (dispositionFilter !== 'all' && rec.disposition !== dispositionFilter) return false;

      // Search term
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const matchesAdvisor = rec.advisorName.toLowerCase().includes(query);
        const matchesCustomer = rec.customerName.toLowerCase().includes(query);
        const matchesPhone = rec.customerPhone.toLowerCase().includes(query);
        const matchesNotes = (rec.notes || '').toLowerCase().includes(query);
        const matchesEmp = (rec.employeeId || '').toLowerCase().includes(query);
        return matchesAdvisor || matchesCustomer || matchesPhone || matchesNotes || matchesEmp;
      }

      return true;
    });
  }, [records, teamFilter, selectedAdvisorId, callTypeFilter, dispositionFilter, searchTerm]);

  // Telemetry Calculations
  const totalCalls = filteredRecords.length;
  
  const totalSeconds = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + (r.durationSeconds || 0), 0);
  }, [filteredRecords]);

  const avgSeconds = totalCalls > 0 ? Math.round(totalSeconds / totalCalls) : 0;
  const avgDurationFormatted = `${Math.floor(avgSeconds / 60)}m ${avgSeconds % 60}s`;

  const convertedCount = filteredRecords.filter((r) => r.disposition === 'Converted').length;
  const conversionRate = totalCalls > 0 ? ((convertedCount / totalCalls) * 100).toFixed(1) : '0.0';

  const avgQualityScore = useMemo(() => {
    const scored = filteredRecords.filter((r) => r.qualityScore !== undefined);
    if (scored.length === 0) return 0;
    const sum = scored.reduce((acc, r) => acc + (r.qualityScore || 0), 0);
    return (sum / scored.length).toFixed(1);
  }, [filteredRecords]);

  // Handle Export CSV
  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;
    const headers = ['Call ID', 'Advisor Name', 'Employee ID', 'Team', 'Customer Name', 'Customer Phone', 'Call Type', 'Duration', 'Disposition', 'Quality Score', 'Call Date', 'Notes'];
    const rows = filteredRecords.map((r) => [
      r.id,
      `"${r.advisorName}"`,
      r.employeeId || '',
      r.team,
      `"${r.customerName}"`,
      `"${r.customerPhone}"`,
      r.callType,
      r.duration,
      r.disposition,
      r.qualityScore || '',
      `"${r.callDate}"`,
      `"${(r.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Team_Kaizen_Call_Records_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle Submit New Record
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName || !newCustomerPhone) return;

    let selectedAdvisorName = 'Unassigned';
    let employeeId = 'TE-ID';

    if (newTeam === 'stationed') {
      const adv = stationedAdvisors.find((a) => a.id === newAdvisorId) || stationedAdvisors[0];
      if (adv) {
        selectedAdvisorName = adv.advisorName;
        employeeId = adv.employeeId || 'TE-ID';
      }
    } else {
      const adv = virtualAdvisors.find((a) => a.id === newAdvisorId) || virtualAdvisors[0];
      if (adv) {
        selectedAdvisorName = adv.advisorName;
        employeeId = adv.employeeId || 'TE-ID';
      }
    }

    const durMin = parseInt(newDurationMin) || 0;
    const durSec = parseInt(newDurationSec) || 0;
    const totalSec = durMin * 60 + durSec;
    const formattedDuration = `${String(durMin).padStart(2, '0')}:${String(durSec).padStart(2, '0')}`;

    const nowStr = new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    onAddRecord({
      advisorId: newAdvisorId || (newTeam === 'stationed' ? stationedAdvisors[0]?.id || 'st-1' : virtualAdvisors[0]?.id || 'vt-1'),
      advisorName: selectedAdvisorName,
      employeeId,
      team: newTeam,
      customerName: newCustomerName,
      customerPhone: newCustomerPhone,
      callType: newCallType,
      duration: formattedDuration,
      durationSeconds: totalSec,
      disposition: newDisposition,
      callDate: nowStr,
      qualityScore: parseInt(newQualityScore) || 90,
      recordingUrl: newRecordingUrl,
      notes: newNotes || 'Manual Telephony log entry.',
      sheetSource: 'Manual Telephony Log'
    });

    setIsModalOpen(false);
    // Reset form
    setNewCustomerName('');
    setNewCustomerPhone('');
    setNewNotes('');
    setNewRecordingUrl('https://drive.google.com/drive/folders/1Q9HLlE66in1e5mkT5GA_sWDouogLM8yu?ths=true');
  };

  const handleCopyPhone = async (phone: string, id: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(phone);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onShowToast?.('Clipboard permission unavailable in browser', 'warning');
    }
  };

  const getDispositionBadge = (disposition: CallRecord['disposition']) => {
    switch (disposition) {
      case 'Converted':
        return <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20 border px-2 py-0.5 rounded-md text-[10px] font-semibold"><CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Converted</span>;
      case 'Interested':
        return <span className="inline-flex items-center gap-1 bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/20 border px-2 py-0.5 rounded-md text-[10px] font-semibold"><UserCheck className="w-3 h-3 text-sky-600 dark:text-sky-400" /> Interested</span>;
      case 'Follow-Up Needed':
        return <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20 border px-2 py-0.5 rounded-md text-[10px] font-semibold"><Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Follow-Up Needed</span>;
      case 'No Answer':
        return <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 border-stone-200/80 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/[0.08] border px-2 py-0.5 rounded-md text-[10px] font-semibold"><PhoneOutgoing className="w-3 h-3 text-stone-500 dark:text-slate-400" /> No Answer</span>;
      case 'Not Interested':
        return <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20 border px-2 py-0.5 rounded-md text-[10px] font-semibold"><XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" /> Not Interested</span>;
      default:
        return <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 border-stone-200/80 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/[0.08] border px-2 py-0.5 rounded-md text-[10px] font-semibold">{disposition}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 relative overflow-hidden shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <EditorialIllustration
              variant="coaching"
              size="sm"
              className="hidden sm:block shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-stone-500 dark:text-slate-400 text-[11px] font-mono font-semibold uppercase tracking-wider mb-1">
                <PhoneCall className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                <span>Telephony &amp; Call Audit Console</span>
              </div>
              <h1 className="card-title text-xl sm:text-2xl font-bold text-stone-900 dark:text-white tracking-tight">
                Advisor Call Records &amp; Audio Logs
              </h1>
              <p className="subtext text-xs text-stone-500 dark:text-slate-400 mt-1 max-w-2xl">
                Real-time audit directory mapping reach calls, customer talktime, disposition outcomes, CE quality marks, and playback recordings.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://drive.google.com/drive/folders/1BGEaDod5zXZ6nvoNfYsGvry02c2oElZk?ths=true"
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/25 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0"
              title="Open Good Call Drive Folder"
            >
              <Folder className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="whitespace-nowrap">Good Call</span>
              <ExternalLink className="w-3 h-3 text-emerald-600 dark:text-emerald-400 opacity-75 shrink-0" />
            </a>

            <a
              href="https://drive.google.com/drive/folders/1Tk2c1pQKVmBhJkZqSeMHizWdeW_cMeah"
              target="_blank"
              rel="noreferrer"
              className="bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100/80 dark:hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/25 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0"
              title="Open Follow Up Drive Folder"
            >
              <Folder className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="whitespace-nowrap">Follow Up</span>
              <ExternalLink className="w-3 h-3 text-sky-600 dark:text-sky-400 opacity-75 shrink-0" />
            </a>

            <button
              onClick={handleExportCsv}
              className="bg-[#FAF9F6] dark:bg-[#181D28] hover:bg-stone-100 dark:hover:bg-white/[0.06] text-stone-700 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="bg-stone-900 dark:bg-white hover:bg-stone-800 dark:hover:bg-stone-100 text-white dark:text-stone-900 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.2]" />
              <span>Log Call Record</span>
            </button>
          </div>
        </div>

        {/* Top Telemetry Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-stone-200/80 dark:border-white/[0.08]">
          <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3.5 transition-colors">
            <span className="label-text text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider block">Total Logged Calls</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="metric-value text-xl sm:text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums">{totalCalls}</span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-semibold">Live</span>
            </div>
          </div>

          <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3.5 transition-colors">
            <span className="label-text text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider block">Avg Duration</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="metric-value text-xl sm:text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums">{avgDurationFormatted}</span>
              <Clock className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
            </div>
          </div>

          <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3.5 transition-colors">
            <span className="label-text text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider block">Conversion Rate</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="metric-value text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">{conversionRate}%</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            </div>
          </div>

          <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3.5 transition-colors">
            <span className="label-text text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider block">Avg CE Audit Grade</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="metric-value text-xl sm:text-2xl font-bold text-[var(--brand-primary)] font-mono tabular-nums">{avgQualityScore}%</span>
              <Award className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search Control Toolbar */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by advisor name, customer name, phone number, or notes..."
              className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl pl-10 pr-8 py-2 text-xs text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-ring)] transition-colors font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear call record search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 p-0.5 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Team Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#0F131B] p-1 rounded-xl border border-stone-200/80 dark:border-white/[0.08] shrink-0">
              <button
                onClick={() => setTeamFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  teamFilter === 'all'
                    ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs ring-1 ring-stone-200/80 dark:ring-white/[0.08]'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                All Teams
              </button>
              <button
                onClick={() => setTeamFilter('stationed')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  teamFilter === 'stationed'
                    ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs ring-1 ring-stone-200/80 dark:ring-white/[0.08]'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                Stationed Team
              </button>
              <button
                onClick={() => setTeamFilter('virtual')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  teamFilter === 'virtual'
                    ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs ring-1 ring-stone-200/80 dark:ring-white/[0.08]'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                Virtual Team
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-500/25 transition-colors cursor-pointer shrink-0"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Secondary Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2.5 border-t border-stone-200/80 dark:border-white/[0.08]">
          <div>
            <label className="label-text block text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider mb-1">Filter by Advisor</label>
            <select
              value={selectedAdvisorId}
              onChange={(e) => setSelectedAdvisorId(e.target.value)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-stone-800 dark:text-slate-200 focus:outline-none focus:border-[var(--brand-primary)] font-medium cursor-pointer"
            >
              <option value="all">All Advisors ({allAdvisors.length})</option>
              <optgroup label="Stationed Team">
                {stationedAdvisors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.advisorName} ({a.employeeId || 'ST'})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Virtual Team">
                {virtualAdvisors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.advisorName} ({a.employeeId || 'VT'})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label className="label-text block text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider mb-1">Filter by Call Type</label>
            <select
              value={callTypeFilter}
              onChange={(e) => setCallTypeFilter(e.target.value)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-stone-800 dark:text-slate-200 focus:outline-none focus:border-[var(--brand-primary)] font-medium cursor-pointer"
            >
              <option value="all">All Call Types</option>
              <option value="Sales Closing">Sales Closing</option>
              <option value="Outbound Reach">Outbound Reach</option>
              <option value="CE Audit Call">CE Audit Call</option>
              <option value="Inbound Query">Inbound Query</option>
              <option value="Follow-Up Call">Follow-Up Call</option>
            </select>
          </div>

          <div>
            <label className="label-text block text-[10px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider mb-1">Filter by Disposition</label>
            <select
              value={dispositionFilter}
              onChange={(e) => setDispositionFilter(e.target.value)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-stone-800 dark:text-slate-200 focus:outline-none focus:border-[var(--brand-primary)] font-medium cursor-pointer"
            >
              <option value="all">All Dispositions</option>
              <option value="Converted">Converted</option>
              <option value="Interested">Interested</option>
              <option value="Follow-Up Needed">Follow-Up Needed</option>
              <option value="No Answer">No Answer</option>
              <option value="Not Interested">Not Interested</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Advisor Payment Sharing Bar */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-4 shadow-xs flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl shrink-0">
            <CreditCard className="w-5 h-5 text-[var(--brand-primary)]" />
          </div>
          <div>
            <h4 className="card-title text-xs font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <span>Quick Advisor Payment Messages</span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono font-semibold">
                · 10MS bKash/Nagad
              </span>
            </h4>
            <p className="subtext text-[11px] text-stone-500 dark:text-slate-400">
              1-Click copy payment messages for advisors Rabita, Tahshin, Setu, Anisa &amp; Mayida to send to students.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
          {[
            {
              id: 'rabita',
              name: 'Rabita',
              phone: '01320676761',
              colorClass: 'text-rose-700 dark:text-rose-300',
              iconColor: 'text-rose-600 dark:text-rose-400',
              msg: 'আসসালামু আলাইকুম, আমি রাবিতা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01320676761 ধন্যবাদ।'
            },
            {
              id: 'tahshin',
              name: 'Tahshin',
              phone: '01778336887',
              colorClass: 'text-sky-700 dark:text-sky-300',
              iconColor: 'text-sky-600 dark:text-sky-400',
              msg: 'আসসালামু আলাইকুম, আমি তাহ্শিন  ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01778336887 ধন্যবাদ।'
            },
            {
              id: 'setu',
              name: 'Setu',
              phone: '01304167422',
              colorClass: 'text-emerald-700 dark:text-emerald-300',
              iconColor: 'text-emerald-600 dark:text-emerald-400',
              msg: 'আসসালামু আলাইকুম, আমি সেতু  ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01304167422  ধন্যবাদ।'
            },
            {
              id: 'anisa',
              name: 'Anisa',
              phone: '01601388897',
              colorClass: 'text-purple-700 dark:text-purple-300',
              iconColor: 'text-purple-600 dark:text-purple-400',
              msg: 'আসসালামু আলাইকুম, আমি আনিসা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01601388897 ধন্যবাদ।'
            },
            {
              id: 'mayida',
              name: 'Mayida',
              phone: '01756089829',
              colorClass: 'text-amber-700 dark:text-amber-300',
              iconColor: 'text-amber-600 dark:text-amber-400',
              msg: 'আসসালামু আলাইকুম, আমি মায়িদা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ বা নগদ করুন এই নাম্বারে 01756089829 ধন্যবাদ।'
            }
          ].map((adv) => (
            <button
              key={adv.id}
              type="button"
              onClick={() => handleCopyPaymentMsg(adv.msg, adv.id, adv.name)}
              className={`px-3 py-1.5 bg-[#FAF9F6] hover:bg-stone-100 dark:bg-[#181D28] dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08] text-xs font-semibold font-mono tabular-nums ${adv.colorClass} rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer`}
              title={`Copy ${adv.name}'s Payment Message (${adv.phone})`}
            >
              {copiedPaymentTag === adv.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold font-sans">Copied {adv.name}!</span>
                </>
              ) : (
                <>
                  <Copy className={`w-3.5 h-3.5 ${adv.iconColor}`} />
                  <span>{adv.name}: {adv.phone}</span>
                </>
              )}
            </button>
          ))}

          {/* Quick Portal Links (Non-redundant with top header Drive links) */}
          <div className="flex flex-wrap items-center gap-1.5 xl:border-l border-stone-200/80 dark:border-white/[0.08] xl:pl-2">
            {onOpenPitchModal && (
              <button
                type="button"
                onClick={onOpenPitchModal}
                className="px-2.5 py-1.5 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100/80 dark:hover:bg-rose-500/20 border border-rose-200/80 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                title="Open Defined Call Pitch Journey - Telesales Scripts & Objection Handling"
              >
                <PhoneCall className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Call Pitch Journey</span>
              </button>
            )}

            <a
              href="https://sites.google.com/view/10msmirpur/home"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100/80 dark:hover:bg-sky-500/20 border border-sky-200/80 dark:border-sky-500/25 text-sky-700 dark:text-sky-300 text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
              title="10MS Mirpur Essential Link Google Site"
            >
              <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Essential Link</span>
              <ExternalLink className="w-3 h-3 text-sky-600 dark:text-sky-400 opacity-70" />
            </a>

            <a
              href="https://sites.google.com/view/10ms-vt-essential/home"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 bg-stone-100 dark:bg-white/[0.05] hover:bg-stone-200/80 dark:hover:bg-white/[0.1] border border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
              title="Virtual Team Essential Links Google Site"
            >
              <Globe className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400" />
              <span>Virtual Link</span>
              <ExternalLink className="w-3 h-3 text-stone-500 dark:text-slate-400 opacity-70" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Records Table */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-[var(--brand-primary)]" />
            <h3 className="card-title text-sm font-bold text-stone-900 dark:text-white">Call Directory ({filteredRecords.length} records)</h3>
          </div>
          <span className="subtext text-[11px] text-stone-500 dark:text-slate-400 font-mono">
            Showing {filteredRecords.length} of {records.length} records
          </span>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-4 flex flex-col items-center">
            <EditorialIllustration variant="empty" size="md" />
            <p className="text-sm font-semibold text-stone-600 dark:text-slate-400">No call records match your active search or filters.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setTeamFilter('all');
                setSelectedAdvisorId('all');
                setCallTypeFilter('all');
                setDispositionFilter('all');
              }}
              className="text-xs text-[var(--brand-primary)] font-semibold hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#FAF9F6] dark:bg-[#181D28] text-stone-500 dark:text-slate-400 uppercase text-[10px] font-semibold tracking-wider border-b border-stone-200/80 dark:border-white/[0.08]">
                  <th className="py-3 px-4">Advisor &amp; Team</th>
                  <th className="py-3 px-4">Call Details</th>
                  <th className="py-3 px-4">CE Audit &amp; Notes</th>
                  <th className="py-3 px-4 min-w-[190px]">Drive Recording &amp; Player</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-white/[0.06] text-stone-700 dark:text-slate-300 font-medium">
                {filteredRecords.map((rec) => {
                  const isPlaying = activePlayingId === rec.id;
                  const isStationed = rec.team === 'stationed';

                  return (
                    <tr key={rec.id} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.02] transition-colors">
                      {/* Advisor column */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => {
                            if (isStationed) {
                              const adv = stationedAdvisors.find((a) => a.id === rec.advisorId || a.advisorName === rec.advisorName);
                              if (adv) onSelectAdvisor(adv, 'stationed');
                            } else {
                              const adv = virtualAdvisors.find((a) => a.id === rec.advisorId || a.advisorName === rec.advisorName);
                              if (adv) onSelectAdvisor(adv, 'virtual');
                            }
                          }}
                          className="flex items-center gap-2.5 group text-left cursor-pointer"
                        >
                          <div className={`w-8 h-8 rounded-lg font-semibold flex items-center justify-center text-xs font-mono shrink-0 ${
                            isStationed ? 'bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/20' : 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/20'
                          }`}>
                            {rec.advisorName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-stone-900 dark:text-white group-hover:text-[var(--brand-primary)] transition-colors block">
                              {rec.advisorName}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-stone-500 dark:text-slate-400 font-mono">
                              <span>{rec.employeeId || 'TE-ID'}</span>
                              <span>·</span>
                              <span className="capitalize">{rec.team}</span>
                            </div>
                          </div>
                        </button>
                      </td>

                      {/* Call Details */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span className="font-semibold text-stone-900 dark:text-slate-200 block text-xs">{rec.callType}</span>
                          <span className="block text-[10px] text-stone-500 dark:text-slate-400 font-mono">
                            {rec.callDate} • {rec.duration}
                          </span>
                        </div>
                      </td>

                      {/* CE Audit Score & Remarks Notes */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            {rec.qualityScore !== undefined ? (
                              <span className={`font-mono font-semibold px-2 py-0.5 rounded-md text-[11px] border ${
                                rec.qualityScore >= 90
                                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25'
                                  : rec.qualityScore >= 75
                                  ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25'
                                  : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/25'
                              }`}>
                                Grade: {rec.qualityScore}%
                              </span>
                            ) : (
                              <span className="text-stone-400 dark:text-slate-500 text-[10px] italic">Not Audited</span>
                            )}
                            <span className="text-[10px] text-stone-500 dark:text-slate-400 font-mono">{rec.callDate}</span>
                          </div>

                          {rec.notes && (
                            <p className="text-[11px] text-stone-700 dark:text-slate-300 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-2 rounded-lg leading-relaxed flex items-start gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                              <span>{rec.notes}</span>
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Interactive Audio Player & Google Drive Recording Button */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-2">
                          {rec.recordingUrl && (
                            <div className="flex items-center gap-1.5">
                              {isFolderUrl(rec.recordingUrl) ? (
                                <>
                                  <a
                                    href={rec.recordingUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex-1 inline-flex items-center gap-1.5 text-xs bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100/80 dark:hover:bg-amber-500/20 border border-amber-200/80 dark:border-amber-500/25 text-amber-700 dark:text-amber-300 font-semibold px-2.5 py-1.5 rounded-xl transition-colors justify-center cursor-pointer"
                                  >
                                    <Folder className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <span>Open Drive Folder</span>
                                    <ExternalLink className="w-3 h-3 text-amber-600 dark:text-amber-400 opacity-80" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => setDriveEmbedRecord(rec)}
                                    aria-label={`Open audio audit details for ${rec.advisorName}`}
                                    title="View Audit Details & Voice Reader"
                                    className="p-1.5 bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08] text-[var(--brand-primary)] rounded-xl transition-colors shrink-0 cursor-pointer"
                                  >
                                    <FileAudio className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setDriveEmbedRecord(rec)}
                                    className="flex-1 inline-flex items-center gap-1.5 text-xs bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100/80 dark:hover:bg-sky-500/20 border border-sky-200/80 dark:border-sky-500/25 text-sky-700 dark:text-sky-300 font-semibold px-2.5 py-1.5 rounded-xl transition-colors justify-center cursor-pointer"
                                  >
                                    <FileAudio className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                                    <span>Play Drive Player</span>
                                  </button>
                                  <a
                                    href={rec.recordingUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`Open Drive file in new tab for ${rec.advisorName}`}
                                    title="Open Drive File in New Tab"
                                    className="p-1.5 bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08] text-stone-500 dark:text-slate-300 rounded-xl transition-colors shrink-0"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                                  </a>
                                </>
                              )}
                            </div>
                          )}

                          <div className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleTogglePlay(rec)}
                              aria-label={isPlaying ? `Stop audio audit for ${rec.advisorName}` : `Play audio audit for ${rec.advisorName}`}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                isPlaying 
                                  ? 'bg-[var(--brand-primary)] text-white' 
                                  : 'bg-white dark:bg-[#181D28] hover:bg-stone-100 dark:hover:bg-white/[0.08] text-[var(--brand-primary)] border border-stone-200/80 dark:border-white/[0.08]'
                              }`}
                            >
                              {isPlaying ? (
                                <Pause className="w-3.5 h-3.5 fill-white" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
                              )}
                            </button>

                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between text-[9px] font-mono tabular-nums text-stone-500 dark:text-slate-400">
                                <span className="text-[var(--brand-primary)] font-semibold">{isPlaying ? 'AUDIO ACTIVE' : 'AUDIO LOG'}</span>
                                <span>{isPlaying ? `${Math.round((playbackProgress / 100) * 10)}s` : rec.duration}</span>
                              </div>
                              <div className="h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden relative">
                                <div
                                  className="h-full bg-[var(--brand-primary)] transition-all duration-300"
                                  style={{ width: isPlaying ? `${playbackProgress}%` : '0%' }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label={`Delete call record for ${rec.advisorName}`}
                          title="Delete Call Record"
                          className="text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Call Record Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Log New Advisor Call Record"
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto text-stone-900 dark:text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/[0.08] pb-3">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-5 h-5 text-[var(--brand-primary)]" />
                  <h3 className="text-base font-bold text-stone-900 dark:text-white">Log New Advisor Call Record</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close call record modal"
                  className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
                {/* Team Selection */}
                <div>
                  <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Select Advisor Team</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNewTeam('stationed');
                        if (stationedAdvisors.length > 0) setNewAdvisorId(stationedAdvisors[0].id);
                      }}
                      className={`p-2.5 rounded-xl border text-center font-semibold transition-colors cursor-pointer ${
                        newTeam === 'stationed'
                          ? 'bg-sky-50 border-sky-400 text-sky-700 dark:bg-sky-500/15 dark:border-sky-500/40 dark:text-sky-300'
                          : 'bg-[#FAF9F6] border-stone-200/80 text-stone-600 dark:bg-[#0F131B] dark:border-white/[0.08] dark:text-slate-300'
                      }`}
                    >
                      Stationed Advisor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewTeam('virtual');
                        if (virtualAdvisors.length > 0) setNewAdvisorId(virtualAdvisors[0].id);
                      }}
                      className={`p-2.5 rounded-xl border text-center font-semibold transition-colors cursor-pointer ${
                        newTeam === 'virtual'
                          ? 'bg-sky-50 border-sky-400 text-sky-700 dark:bg-sky-500/15 dark:border-sky-500/40 dark:text-sky-300'
                          : 'bg-[#FAF9F6] border-stone-200/80 text-stone-600 dark:bg-[#0F131B] dark:border-white/[0.08] dark:text-slate-300'
                      }`}
                    >
                      Virtual Advisor
                    </button>
                  </div>
                </div>

                {/* Advisor dropdown */}
                <div>
                  <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Advisor Name</label>
                  <select
                    value={newAdvisorId}
                    onChange={(e) => setNewAdvisorId(e.target.value)}
                    className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    required
                  >
                    {newTeam === 'stationed'
                      ? stationedAdvisors.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.advisorName} ({a.employeeId || 'ST'})
                          </option>
                        ))
                      : virtualAdvisors.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.advisorName} ({a.employeeId || 'VT'})
                          </option>
                        ))}
                  </select>
                </div>

                {/* Customer Details */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Customer Name *</label>
                    <input
                      type="text"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      placeholder="e.g. Tanvir Hossain"
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-[var(--brand-primary)]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Customer Phone *</label>
                    <input
                      type="text"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      placeholder="+880 1712-345678"
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white placeholder:text-stone-400 font-mono focus:outline-none focus:border-[var(--brand-primary)]"
                      required
                    />
                  </div>
                </div>

                {/* Call Type & Disposition */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Call Type</label>
                    <select
                      value={newCallType}
                      onChange={(e) => setNewCallType(e.target.value as any)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    >
                      <option value="Outbound Reach">Outbound Reach</option>
                      <option value="Sales Closing">Sales Closing</option>
                      <option value="Inbound Query">Inbound Query</option>
                      <option value="CE Audit Call">CE Audit Call</option>
                      <option value="Follow-Up Call">Follow-Up Call</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Disposition Outcome</label>
                    <select
                      value={newDisposition}
                      onChange={(e) => setNewDisposition(e.target.value as any)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    >
                      <option value="Converted">Converted</option>
                      <option value="Interested">Interested</option>
                      <option value="Follow-Up Needed">Follow-Up Needed</option>
                      <option value="No Answer">No Answer</option>
                      <option value="Not Interested">Not Interested</option>
                    </select>
                  </div>
                </div>

                {/* Duration & Quality Mark */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Duration (Min)</label>
                    <input
                      type="number"
                      min="0"
                      value={newDurationMin}
                      onChange={(e) => setNewDurationMin(e.target.value)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 font-mono text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Duration (Sec)</label>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={newDurationSec}
                      onChange={(e) => setNewDurationSec(e.target.value)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 font-mono text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">QA Score (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={newQualityScore}
                      onChange={(e) => setNewQualityScore(e.target.value)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 font-mono text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                </div>

                {/* Google Drive Link */}
                <div>
                  <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Google Drive Recording / Folder URL</label>
                  <input
                    type="text"
                    value={newRecordingUrl}
                    onChange={(e) => setNewRecordingUrl(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/... or file link"
                    className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white font-mono text-xs placeholder:text-stone-400 focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>

                {/* Call Notes */}
                <div>
                  <label className="block font-semibold text-stone-800 dark:text-slate-200 mb-1">Call Notes &amp; Remarks</label>
                  <textarea
                    rows={3}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Enter call outcome details, student course interest, payment method..."
                    className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>

                {/* Submit Actions */}
                <div className="flex justify-end gap-2 pt-3 border-t border-stone-200/80 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-[#181D28] dark:hover:bg-white/[0.08] text-stone-700 dark:text-slate-200 font-semibold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-stone-900 dark:bg-white hover:bg-stone-800 dark:hover:bg-stone-100 text-white dark:text-stone-900 font-semibold px-5 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    Save Call Record
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Google Drive Call Recording Embedded Player Modal */}
      <AnimatePresence>
        {driveEmbedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDriveEmbedRecord(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Google Drive Call Audit Player for ${driveEmbedRecord.advisorName}`}
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 my-8 text-stone-900 dark:text-slate-100"
            >
              <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/[0.08] pb-3">
                <div className="flex items-center gap-2">
                  <FileAudio className="w-5 h-5 text-[var(--brand-primary)]" />
                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-white">{driveEmbedRecord.advisorName}</h3>
                    <p className="text-xs text-stone-500 dark:text-slate-400">Google Drive Call Audit Player</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDriveEmbedRecord(null)}
                  aria-label="Close audio player modal"
                  className="text-stone-400 hover:text-stone-700 dark:hover:text-white p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* In-App Direct Audio Player Engine */}
              <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-3.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-sky-700 dark:text-sky-400 font-semibold flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    IN-APP AUDIO PLAYER ENGINE
                  </span>
                  <span className="text-stone-500 dark:text-slate-400">{driveEmbedRecord.duration}</span>
                </div>

                <div className="flex items-center gap-3 bg-white dark:bg-[#0F131B] p-2.5 rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
                  <button
                    onClick={() => handleTogglePlay(driveEmbedRecord)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      activePlayingId === driveEmbedRecord.id
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                    }`}
                  >
                    {activePlayingId === driveEmbedRecord.id ? (
                      <>
                        <Pause className="w-4 h-4 fill-white" />
                        <span>Stop Voice Audit</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-white" />
                        <span>Play Voice Audit Aloud</span>
                      </>
                    )}
                  </button>

                  <div className="flex-1 space-y-1 text-right">
                    <p className="text-[10px] text-sky-700 dark:text-sky-400 font-semibold truncate">
                      {activePlayingId === driveEmbedRecord.id ? 'Playing Audio & Speech Output...' : 'Ready to stream audio'}
                    </p>
                    <p className="text-[9px] text-stone-500 dark:text-slate-400 font-mono">Web Audio Synth + Voice Synthesizer</p>
                  </div>
                </div>
              </div>

              {/* Google Drive Embedded Player & Notice */}
              <div className="space-y-3">
                {driveEmbedRecord.recordingUrl ? (
                  isFolderUrl(driveEmbedRecord.recordingUrl) ? (
                    <div className="bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 p-4 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Folder className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span className="font-mono text-amber-900 dark:text-amber-200 font-semibold text-xs uppercase tracking-wider">
                            GOOGLE DRIVE CALL AUDIO FOLDER
                          </span>
                        </div>
                        <span className="text-[10px] bg-amber-100 dark:bg-amber-500/15 border border-amber-300/80 dark:border-amber-500/25 text-amber-900 dark:text-amber-200 px-2 py-0.5 rounded-md font-semibold">
                          Folder Link
                        </span>
                      </div>

                      <p className="text-xs text-stone-800 dark:text-slate-200 leading-relaxed">
                        This link points to a <strong>Google Drive Call Audio Folder</strong> containing team call recordings. Click below to open and listen to the files inside Drive:
                      </p>

                      <div className="bg-white dark:bg-[#0F131B] border border-amber-200/80 dark:border-amber-500/25 p-2.5 rounded-xl text-xs font-mono text-amber-800 dark:text-amber-300 truncate">
                        {driveEmbedRecord.recordingUrl}
                      </div>

                      <a
                        href={driveEmbedRecord.recordingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Folder className="w-4 h-4 fill-white/20" />
                        <span>Open Drive Call Recordings Folder (New Tab)</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ) : (
                    <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-3 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 mb-1">
                        <span className="font-mono text-sky-700 dark:text-sky-400 font-semibold">GOOGLE DRIVE EMBEDDED STREAM</span>
                        <a
                          href={driveEmbedRecord.recordingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-700 dark:text-sky-400 hover:underline text-[11px] flex items-center gap-1 font-semibold"
                        >
                          <span>Open Drive File</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <iframe
                        src={driveEmbedRecord.recordingUrl.replace('/view', '/preview').replace('/edit', '/preview')}
                        width="100%"
                        height="150"
                        allow="autoplay"
                        title="Google Drive Call Recording Player"
                        className="rounded-xl border border-stone-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0F131B]"
                      />
                    </div>
                  )
                ) : (
                  <div className="p-4 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl text-center text-xs text-stone-500 dark:text-slate-400">
                    No Google Drive recording link configured for this record.
                  </div>
                )}

                {/* Drive Link Notice & Troubleshooting */}
                <div className="bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 p-3 rounded-xl text-[11px] text-amber-950 dark:text-amber-200 leading-relaxed space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-300">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>Google Drive Access &amp; Link Permission</span>
                  </div>
                  <p>
                    If Google Drive displays <strong className="text-amber-950 dark:text-amber-100 font-mono">&ldquo;Sorry, the file you have requested does not exist&rdquo;</strong>, please ensure:
                  </p>
                  <ul className="list-disc list-inside space-y-0.5 text-amber-900/90 dark:text-amber-200/80 text-[10.5px]">
                    <li>The file sharing in Google Drive is set to <strong>&ldquo;Anyone with the link can view&rdquo;</strong>.</li>
                    <li>Or paste a valid, shared Drive / MP3 link in the link editor below.</li>
                  </ul>
                </div>
              </div>

              {/* Link Editor */}
              <div className="bg-[#FAF9F6] dark:bg-[#181D28] p-3.5 rounded-xl border border-stone-200/80 dark:border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-stone-800 dark:text-slate-200">Recording Link URL</label>
                  <button
                    onClick={() => setIsEditingUrl(!isEditingUrl)}
                    className="text-[10px] text-sky-700 dark:text-sky-400 hover:underline font-semibold cursor-pointer"
                  >
                    {isEditingUrl ? 'Cancel Edit' : 'Edit Recording Link'}
                  </button>
                </div>

                {isEditingUrl ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editUrlInput}
                      onChange={(e) => setEditUrlInput(e.target.value)}
                      placeholder="https://drive.google.com/file/d/.../view or direct MP3 link"
                      className="w-full bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-stone-900 dark:text-white focus:outline-none focus:border-[var(--brand-primary)] font-mono"
                    />
                    <button
                      onClick={() => {
                        const updated = { ...driveEmbedRecord, recordingUrl: editUrlInput };
                        setDriveEmbedRecord(updated);
                        if (onUpdateRecord) {
                          onUpdateRecord(updated);
                        }
                        setIsEditingUrl(false);
                      }}
                      className="w-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      Save Updated Recording URL
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-stone-600 dark:text-slate-300 font-mono truncate bg-white dark:bg-[#0F131B] p-2 rounded-lg border border-stone-200/80 dark:border-white/[0.08]">
                    {driveEmbedRecord.recordingUrl || 'No URL configured'}
                  </p>
                )}
              </div>

              {/* Details summary */}
              <div className="bg-[#FAF9F6] dark:bg-[#181D28] p-3.5 rounded-xl border border-stone-200/80 dark:border-white/[0.08] space-y-2 text-xs">
                <div className="flex items-center justify-between text-stone-800 dark:text-slate-200 text-[11px]">
                  <span>Call Type: <strong>{driveEmbedRecord.callType}</strong></span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">QA Score: {driveEmbedRecord.qualityScore}%</span>
                </div>
                {driveEmbedRecord.notes && (
                  <p className="text-stone-700 dark:text-slate-200 text-[11px] bg-white dark:bg-[#0F131B] p-2 rounded-lg border border-stone-200/80 dark:border-white/[0.08]">
                    <strong>Audit Remarks:</strong> {driveEmbedRecord.notes}
                  </p>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex items-center gap-2 pt-1">
                {driveEmbedRecord.recordingUrl && (
                  <a
                    href={driveEmbedRecord.recordingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Open in Drive New Tab</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  onClick={() => setDriveEmbedRecord(null)}
                  className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-[#181D28] dark:hover:bg-white/[0.08] text-stone-700 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
