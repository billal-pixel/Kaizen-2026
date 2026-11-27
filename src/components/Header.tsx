import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  BarChart3, 
  Users, 
  CheckSquare, 
  Clock, 
  Sparkles, 
  PhoneCall, 
  ShieldCheck, 
  Sun, 
  Moon, 
  FileSpreadsheet,
  Zap,
  CheckCircle2,
  Pause,
  Play,
  RefreshCw,
  Link2,
  Globe,
  Folder,
  BookOpen,
  CreditCard,
  ExternalLink,
  Search,
  Copy,
  Check,
  Box,
  Settings,
  Building2,
  Target,
  Monitor,
  Palette
} from 'lucide-react';
import { KaizenLogo } from './KaizenLogo';
import { StationedAdvisor, VirtualAdvisor } from '../types';
import { syncAllSheetsData, PRIMARY_DEFAULT_SHEET } from '../utils/sheetSync';
import type { ThreeBgPalette } from './ThreeBackground';

interface HeaderProps {
  activeTab: 'overview' | 'target' | 'stationed' | 'virtual' | 'tasks' | 'time' | 'call_records' | 'ai_report';
  setActiveTab: (tab: 'overview' | 'target' | 'stationed' | 'virtual' | 'tasks' | 'time' | 'call_records' | 'ai_report') => void;
  teamLeaderName: string;
  theme?: 'dark' | 'light';
  themeMode?: 'light' | 'dark' | 'system';
  themePalette?: ThreeBgPalette;
  onSelectThemeMode?: (mode: 'light' | 'dark' | 'system') => void;
  onSelectThemePalette?: (palette: ThreeBgPalette) => void;
  onToggleTheme?: () => void;
  onOpenSheetSync: () => void;
  onOpenAddModal: () => void;
  onOpenPaymentModal?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenThreeBgModal?: () => void;
  onOpenPitchModal?: () => void;
  threeBgEnabled?: boolean;
  threeBgStyle?: string;
  onShowToast?: (msg: string) => void;
  onResetData?: () => void;
  stationedCount: number;
  virtualCount: number;
  callRecordsCount?: number;
  totalSales: number;
  avgKpi: number;
  sheetUrl?: string;
  onUpdateSheetUrl?: (newUrl: string) => void;
  onImportStationedData?: (data: StationedAdvisor[], replace?: boolean) => void;
  onImportVirtualData?: (data: VirtualAdvisor[], replace?: boolean) => void;
}

const PALETTE_OPTIONS: Array<{
  id: ThreeBgPalette;
  label: string;
  swatch: string;
  ring: string;
}> = [
  { id: 'ocean', label: 'Sky Blue', swatch: '#0284C7', ring: 'ring-sky-500/40' },
  { id: 'indigo', label: 'Indigo', swatch: '#4F46E5', ring: 'ring-indigo-500/40' },
  { id: 'emerald', label: 'Kaizen Jade', swatch: '#059669', ring: 'ring-emerald-500/40' },
  { id: 'slate', label: 'Graphite', swatch: '#475569', ring: 'ring-slate-500/40' },
];

export const Header: React.FC<HeaderProps> = React.memo(({
  activeTab,
  setActiveTab,
  teamLeaderName,
  theme = 'dark',
  themeMode = 'dark',
  themePalette = 'ocean',
  onSelectThemeMode,
  onSelectThemePalette,
  onToggleTheme,
  onOpenSheetSync,
  onOpenAddModal,
  onOpenPaymentModal,
  onOpenCommandPalette,
  onOpenThreeBgModal,
  onOpenPitchModal,
  threeBgEnabled = true,
  threeBgStyle = 'Cyber Grid',
  onShowToast,
  stationedCount,
  virtualCount,
  callRecordsCount = 0,
  sheetUrl,
  onImportStationedData,
  onImportVirtualData,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isThemeOpen, setIsThemeOpen] = useState<boolean>(false);
  const [showQuickTools, setShowQuickTools] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kaizen_header_quick_tools') === 'true';
    } catch {
      return false;
    }
  });
  const settingsDropdownRef = useRef<HTMLDivElement>(null);
  const themeDropdownRef = useRef<HTMLDivElement>(null);

  const toggleQuickTools = () => {
    setShowQuickTools((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('kaizen_header_quick_tools', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (settingsDropdownRef.current && !settingsDropdownRef.current.contains(target)) {
        setIsSettingsOpen(false);
      }
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(target)) {
        setIsThemeOpen(false);
      }
    };
    if (isSettingsOpen || isThemeOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSettingsOpen, isThemeOpen]);

  const [isPaused, setIsPaused] = useState<boolean>(() => {
    const saved = localStorage.getItem('kaizen_auto_sync_enabled');
    return saved !== null ? !JSON.parse(saved) : false;
  });
  const [countdown, setCountdown] = useState<number>(12);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => {
    const saved = localStorage.getItem('kaizen_last_sync_time');
    return saved || '3:39:21 PM';
  });
  const [syncedAdvisorsCount, setSyncedAdvisorsCount] = useState<number>(() => {
    return stationedCount + virtualCount || 20;
  });

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (stationedCount + virtualCount > 0) {
      setSyncedAdvisorsCount(stationedCount + virtualCount);
    }
  }, [stationedCount, virtualCount]);

  // Sync execution
  const executeSync = useCallback(async () => {
    setIsSyncing(true);
    try {
      const target = sheetUrl || PRIMARY_DEFAULT_SHEET;
      const res = await syncAllSheetsData(target);
      if (res.success) {
        if (res.stationed && res.stationed.length > 0 && onImportStationedData) {
          onImportStationedData(res.stationed, true);
        }
        if (res.virtual && res.virtual.length > 0 && onImportVirtualData) {
          onImportVirtualData(res.virtual, true);
        }
        const total = (res.stationed?.length || 0) + (res.virtual?.length || 0);
        if (total > 0) setSyncedAdvisorsCount(total);
        const timeStr = new Date().toLocaleTimeString();
        setLastSyncTime(timeStr);
        localStorage.setItem('kaizen_last_sync_time', timeStr);
      }
    } catch (err) {
      console.warn('Sync trigger error:', err);
    } finally {
      setIsSyncing(false);
      setCountdown(12);
    }
  }, [sheetUrl, onImportStationedData, onImportVirtualData]);

  // Auto-polling countdown loop
  useEffect(() => {
    if (isPaused) {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      return;
    }

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          executeSync();
          return 12;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [isPaused, executeSync]);

  const togglePause = () => {
    setIsPaused((prev) => {
      const next = !prev;
      localStorage.setItem('kaizen_auto_sync_enabled', JSON.stringify(!next));
      return next;
    });
  };

  const [copiedQuickId, setCopiedQuickId] = useState<string | null>(null);

  const handleQuickCopy = (text: string, id: string, name: string) => {
    navigator.clipboard.writeText(text);
    setCopiedQuickId(id);
    if (onShowToast) {
      onShowToast(`Copied ${name}'s payment details`);
    }
    setTimeout(() => setCopiedQuickId(null), 2000);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: BarChart3, keyNum: '1' },
    { id: 'target', label: 'Sales Target', shortLabel: 'Target', icon: Target, keyNum: '2' },
    { id: 'stationed', label: 'Stationed Team', shortLabel: 'Stationed', icon: Users, badge: stationedCount || 13, keyNum: '3' },
    { id: 'virtual', label: 'Virtual Team', shortLabel: 'Virtual', icon: Users, badge: virtualCount || 0, keyNum: '4' },
    { id: 'call_records', label: 'Call Records', shortLabel: 'Calls', icon: PhoneCall, badge: callRecordsCount || 5, keyNum: '5' },
    { id: 'tasks', label: 'Task Manager', shortLabel: 'Tasks', icon: CheckSquare, keyNum: '6' },
    { id: 'time', label: 'Time Tracker', shortLabel: 'Time', icon: Clock, keyNum: '7' },
    { id: 'ai_report', label: 'AI Operations', shortLabel: 'AI Audit', icon: Sparkles, isAi: true, keyNum: '8' },
  ] as const;

  // Direct Resource Links
  const teamResources = [
    {
      label: 'Call Pitch Journey',
      type: 'Playbook',
      url: '/assets/aistudio/Defined_Call_Pitch_Journey___Telesales__a819a591',
      icon: PhoneCall,
      color: 'text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Station Group',
      type: 'Doc',
      url: 'https://docs.google.com/document/d/1jaGIrl5ewYbilQj38ZIqf6Cz6AVeQedGyDeuWP7lK7Q/edit?tab=t.0',
      icon: Link2,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Virtual Group',
      type: 'Doc',
      url: 'https://docs.google.com/document/d/1KVLOt1nOmNAsXCtCsxF4TYobUt8zfSGJ3mYq920s1UA/edit?tab=t.0',
      icon: Link2,
      color: 'text-sky-600 dark:text-sky-400',
    },
    {
      label: 'Mirpur Site',
      type: 'Portal',
      url: 'https://sites.google.com/view/10msmirpur/home',
      icon: Globe,
      color: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'VT Site',
      type: 'Portal',
      url: 'https://sites.google.com/view/10ms-vt-essential/home',
      icon: Globe,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Good Call',
      type: 'Drive',
      url: 'https://drive.google.com/drive/folders/1BGEaDod5zXZ6nvoNfYsGvry02c2oElZk?ths=true',
      icon: Folder,
      color: 'text-teal-600 dark:text-teal-400',
    },
    {
      label: 'Follow Up',
      type: 'Drive',
      url: 'https://drive.google.com/drive/folders/1Tk2c1pQKVmBhJkZqSeMHizWdeW_cMeah',
      icon: Folder,
      color: 'text-cyan-600 dark:text-cyan-400',
    },
    {
      label: 'Free Resource',
      type: 'Guide',
      url: 'https://docs.google.com/document/d/1GiVK9N2diFGsYuW9RfFeDVxtl3AnZe9wP3LGo2g0g1o/edit?tab=t.0',
      icon: BookOpen,
      color: 'text-amber-600 dark:text-amber-400',
    }
  ];

  const paymentAdvisors = [
    {
      id: 'rabita_quick',
      name: 'Rabita',
      phone: '01320676761',
      msg: 'আসসালামু আলাইকুম, আমি রাবিতা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01320676761 ধন্যবাদ।'
    },
    {
      id: 'tahshin_quick',
      name: 'Tahshin',
      phone: '01778336887',
      msg: 'আসসালামু আলাইকুম, আমি তাহ্শিন  ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01778336887 ধন্যবাদ।'
    },
    {
      id: 'setu_quick',
      name: 'Setu',
      phone: '01304167422',
      msg: 'আসসালামু আলাইকুম, আমি সেতু  ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01304167422  ধন্যবাদ।'
    },
    {
      id: 'anisa_quick',
      name: 'Anisa',
      phone: '01601388897',
      msg: 'আসসালামু আলাইকুম, আমি আনিসা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ অথবা নগদ করুন এই নাম্বারে 01601388897 ধন্যবাদ।'
    },
    {
      id: 'mayida_quick',
      name: 'Mayida',
      phone: '01756089829',
      msg: 'আসসালামু আলাইকুম, আমি মায়িদা ১০ মিনিট স্কুল থেকে,আপনার কাঙ্ক্ষিত কোর্সে ভর্তি হতে বিকাশ বা নগদ করুন এই নাম্বারে 01756089829 ধন্যবাদ।'
    },
    {
      id: 'city_bank_quick',
      name: 'City Bank',
      phone: '2303373444001',
      msg: 'কাঙ্ক্ষিত কোর্সে ভর্তি হতে ব্যাংকের মাধ্যমে টাকা পাঠাতে পারেন এই একাউন্টে। A/C Name: Md. Estiak Hossain Shaikat A/C No : 2303373444001 Routing Number 225264300 City Bank, Shyamoli Branch Thank You.',
      isBank: true
    }
  ];

  const formatSyncTimeDisplay = (timeStr: string) => {
    if (!timeStr) return '--:--';
    const ampmMatch = timeStr.match(/(AM|PM|am|pm)/i);
    const ampm = ampmMatch ? ` ${ampmMatch[0].toUpperCase()}` : '';
    const cleanTime = timeStr.replace(/(AM|PM|am|pm)/i, '').trim();
    const parts = cleanTime.split(':');
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}${ampm}`;
    }
    return timeStr;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#091124]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 space-y-2.5">
        
        {/* Tier 1: Compact Single-Row Command Bar */}
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
          
          {/* Brand Identity & Team Lead */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="w-8 h-8 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 rounded-lg flex items-center justify-center cursor-pointer hover:border-sky-400 transition-colors shrink-0"
              title="Team Kaizen Operations Dashboard"
            >
              <KaizenLogo size="sm" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 transition-colors leading-none shrink-0 cursor-pointer whitespace-nowrap"
              >
                Team Kaizen
              </button>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>TL: <strong className="text-slate-800 dark:text-slate-200 font-semibold">{teamLeaderName}</strong></span>
              </span>
            </div>
          </div>

          {/* Center: Compact Sheet Sync Status & Controls */}
          <div className="flex-1 min-w-0 max-w-xl hidden md:flex items-center justify-between gap-3 bg-slate-50/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3 py-1.5">
            <div className="flex items-center gap-2 min-w-0 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                Sheet Sync
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {syncedAdvisorsCount} synced
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden xl:inline" aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap hidden xl:inline">
                {formatSyncTimeDisplay(lastSyncTime)}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {isPaused ? 'Paused' : `${countdown}s`}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={togglePause}
                title={isPaused ? "Resume auto sync" : "Pause auto sync"}
                className={`h-7 px-2 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors border shrink-0 ${
                  isPaused
                    ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700'
                }`}
              >
                {isPaused ? <Play className="w-3 h-3 shrink-0" /> : <Pause className="w-3 h-3 shrink-0" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={executeSync}
                disabled={isSyncing}
                title="Sync Google Sheet now"
                className="h-7 px-2 bg-white hover:bg-slate-100 hover:text-sky-700 border border-slate-200/80 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:hover:text-sky-300 dark:border-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 shrink-0"
              >
                <RefreshCw className={`w-3 h-3 shrink-0 ${isSyncing ? 'animate-spin text-sky-600 dark:text-sky-400' : ''}`} />
                <span>Sync</span>
              </button>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Tools Drawer Toggle (1-Click Payments & Workspace Links) */}
            <button
              type="button"
              onClick={toggleQuickTools}
              aria-expanded={showQuickTools}
              title="Toggle 1-Click Payment & Workspace Quick Links"
              className={`h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                showQuickTools
                  ? 'bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-950/60 dark:border-sky-700 dark:text-sky-300'
                  : 'bg-white hover:bg-slate-50 border-slate-200/90 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Pay &amp; Links</span>
            </button>

            {/* Quick Search Trigger (⌘K) */}
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                title="Search advisors, tasks, tabs, or actions (⌘K / Ctrl+K)"
                className="h-8 px-2.5 bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-600 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <kbd className="text-[10px] font-mono px-1 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded font-semibold shrink-0">⌘K</kbd>
              </button>
            )}

            {/* Appearance & Theme Switcher Popover */}
            <div className="relative" ref={themeDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  if (onSelectThemeMode || onSelectThemePalette) {
                    setIsThemeOpen((prev) => !prev);
                    setIsSettingsOpen(false);
                  } else if (onToggleTheme) {
                    onToggleTheme();
                  }
                }}
                title="Appearance & Theme Settings"
                aria-label="Appearance and Theme"
                aria-expanded={isThemeOpen}
                className={`h-8 px-2.5 rounded-lg border flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                  isThemeOpen
                    ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                    : 'bg-white hover:bg-slate-50 border-slate-200/90 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                {themeMode === 'system' ? (
                  <Monitor className="w-3.5 h-3.5 shrink-0" />
                ) : theme === 'light' ? (
                  <Sun className={`w-3.5 h-3.5 shrink-0 ${isThemeOpen ? 'text-white' : 'text-amber-500'}`} />
                ) : (
                  <Moon className={`w-3.5 h-3.5 shrink-0 ${isThemeOpen ? 'text-white' : 'text-sky-300'}`} />
                )}
                <span
                  className="w-2 h-2 rounded-full shrink-0 ring-1 ring-black/15 dark:ring-white/25"
                  style={{
                    backgroundColor:
                      PALETTE_OPTIONS.find((p) => p.id === themePalette)?.swatch || '#0284C7',
                  }}
                />
              </button>

              <AnimatePresence>
                {isThemeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 p-3 space-y-3"
                  >
                    {/* Appearance Mode (Light / Dark / System) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Appearance Mode
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 capitalize">
                          {themeMode === 'system' ? `Auto (${theme})` : themeMode}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200/70 dark:border-slate-700/70">
                        {[
                          { id: 'light' as const, label: 'Light', Icon: Sun },
                          { id: 'dark' as const, label: 'Dark', Icon: Moon },
                          { id: 'system' as const, label: 'System', Icon: Monitor },
                        ].map((opt) => {
                          const active = themeMode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onSelectThemeMode?.(opt.id)}
                              className={`py-1.5 px-2 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                                active
                                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              <opt.Icon className="w-3 h-3 shrink-0" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Theme Accent Palettes */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Palette className="w-3 h-3 text-slate-400" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Accent Theme
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PALETTE_OPTIONS.map((pal) => {
                          const active = themePalette === pal.id;
                          return (
                            <button
                              key={pal.id}
                              type="button"
                              onClick={() => onSelectThemePalette?.(pal.id)}
                              className={`px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                                active
                                  ? 'bg-slate-50 dark:bg-slate-800 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-white ring-1 ' + pal.ring
                                  : 'bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="w-3 h-3 rounded-full shrink-0 border border-black/10 dark:border-white/20"
                                  style={{ backgroundColor: pal.swatch }}
                                />
                                <span className="text-[11px] font-semibold truncate">{pal.label}</span>
                              </div>
                              {active && <Check className="w-3 h-3 text-slate-700 dark:text-slate-200 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Link to 3D Canvas Atmosphere */}
                    {onOpenThreeBgModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsThemeOpen(false);
                          onOpenThreeBgModal();
                        }}
                        className="w-full py-1.5 px-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <Box className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                          <span>3D Atmosphere</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          {threeBgEnabled ? threeBgStyle : 'Off'}
                        </span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Settings Dropdown */}
            <div className="relative" ref={settingsDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(!isSettingsOpen);
                  setIsThemeOpen(false);
                }}
                title="System Tools & Settings"
                aria-label="Settings"
                aria-expanded={isSettingsOpen}
                className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                  isSettingsOpen
                    ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                    : 'bg-white hover:bg-slate-50 border-slate-200/90 text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                <Settings className={`w-4 h-4 transition-transform ${isSettingsOpen ? 'rotate-45' : ''}`} />
              </button>

              <AnimatePresence>
                {isSettingsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 p-1.5 space-y-1"
                  >
                    <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Workspace Settings</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsSettingsOpen(false);
                        onOpenSheetSync();
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/60">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">Sheet Sync Config</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">Manage Sheet URL &amp; cadence</div>
                      </div>
                    </button>

                    {onOpenThreeBgModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onOpenThreeBgModal();
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <div className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 border border-sky-200/80 dark:border-sky-800/60">
                          <Box className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">Canvas Atmosphere</span>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {threeBgEnabled ? threeBgStyle : 'Off'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">Background style &amp; motion</div>
                        </div>
                      </button>
                    )}

                    {onOpenPaymentModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onOpenPaymentModal();
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/60">
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">Payment Templates</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">bKash, Nagad &amp; City Bank</div>
                        </div>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Primary CTA: Add Advisor */}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="h-8 px-3 bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-2xs cursor-pointer shrink-0 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
              <span>Add Advisor</span>
            </button>
          </div>
        </div>

        {/* Optional Expandable Quick Tools Drawer: 1-Click Payment & Portals/Drives */}
        <AnimatePresence initial={false}>
          {showQuickTools && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="bg-slate-50/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-xl p-2.5 space-y-2">
                {/* 1-Click Payment Row */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2 bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    <CreditCard className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      1-Click Payment
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      bKash / Nagad / Bank
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap xl:justify-end">
                    {paymentAdvisors.map((adv) => {
                      const isCopied = copiedQuickId === adv.id;
                      return (
                        <button
                          key={adv.id}
                          type="button"
                          onClick={() => handleQuickCopy(adv.msg, adv.id, adv.name)}
                          className={`h-7 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors border shrink-0 ${
                            isCopied
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-slate-700'
                          }`}
                          title={adv.isBank ? `Copy City Bank details (${adv.phone})` : `Copy ${adv.name} payment text (${adv.phone})`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-white shrink-0" />
                              <span>Copied {adv.name}</span>
                            </>
                          ) : (
                            <>
                              {adv.isBank ? (
                                <Building2 className="w-3 h-3 text-indigo-500 shrink-0" />
                              ) : (
                                <Copy className="w-3 h-3 text-slate-400 shrink-0" />
                              )}
                              <span>{adv.name}</span>
                              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {adv.phone}
                              </span>
                            </>
                          )}
                        </button>
                      );
                    })}

                    {onOpenPaymentModal && (
                      <button
                        type="button"
                        onClick={onOpenPaymentModal}
                        className="h-7 px-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors shrink-0"
                      >
                        <span>All Templates</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Portals & Drives Row */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2 bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      Portals &amp; Drives
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      8 Quick Links
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap xl:justify-end">
                    {teamResources.map((res) => {
                      const Icon = res.icon;
                      const isPitch = res.type === 'Playbook';

                      if (isPitch) {
                        return (
                          <button
                            key={res.label}
                            type="button"
                            onClick={onOpenPitchModal ? onOpenPitchModal : () => window.open(res.url, '_blank')}
                            className="h-7 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors border shrink-0 bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:hover:bg-rose-950 dark:text-rose-200 dark:border-rose-800/70"
                            title="Open Call Pitch Journey Playbook"
                          >
                            <Icon className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
                            <span>{res.label}</span>
                          </button>
                        );
                      }

                      return (
                        <a
                          key={res.label}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-7 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors border shrink-0 bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700"
                          title={`Open ${res.label} (${res.type})`}
                        >
                          <Icon className={`w-3 h-3 ${res.color} shrink-0`} />
                          <span>{res.label}</span>
                          <ExternalLink className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tier 2: Crisp Single-Line Navigation Tabs */}
        <nav className="w-full overflow-x-auto no-scrollbar" aria-label="Main Navigation">
          <div className="grid grid-cols-4 lg:grid-cols-8 gap-1.5 bg-slate-100/90 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800 min-w-[600px] lg:min-w-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  aria-current={isActive ? 'page' : undefined}
                  title={`${tab.label} (Press ${tab.keyNum})`}
                  className={`group relative h-8.5 px-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer select-none whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80 font-semibold dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'
                  }`} />

                  <span className="leading-none whitespace-nowrap">
                    <span className="hidden xl:inline">{tab.label}</span>
                    <span className="inline xl:hidden">{tab.shortLabel}</span>
                  </span>

                  {tab.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono font-bold leading-none ${
                        isActive
                          ? 'text-white/90'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
