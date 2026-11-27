import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import './index.css';
import { 
  StationedAdvisor, 
  VirtualAdvisor, 
  TaskItem, 
  TimeLog,
  CallRecord
} from './types';
import { 
  initialStationedAdvisors, 
  initialVirtualAdvisors, 
  initialTasks, 
  initialTimeLogs,
  initialCallRecords
} from './data/initialData';
import { getNumericKpi } from './utils/sheetParser';
import { deduplicateStationed, deduplicateVirtual } from './utils/sheetSync';
import { Header } from './components/Header';
import { ExecutiveOverview } from './components/ExecutiveOverview';
import { StationedTeamView } from './components/StationedTeamView';
import { VirtualTeamView } from './components/VirtualTeamView';
import { TaskManager } from './components/TaskManager';
import { TimeTracker } from './components/TimeTracker';
import { CallRecordsView } from './components/CallRecordsView';
import { AiPerformanceReport } from './components/AiPerformanceReport';
import { GoogleSheetSyncModal } from './components/GoogleSheetSyncModal';
import { AdvisorDetailModal } from './components/AdvisorDetailModal';
import { AddAdvisorModal } from './components/AddAdvisorModal';
import { PaymentCopyModal } from './components/PaymentCopyModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { Toast, ToastData } from './components/Toast';
import { SyncErrorAlert } from './components/SyncErrorAlert';
import { useAutoRefresh } from './hooks/useAutoRefresh';
import { ThreeBackground, ThreeBgStyle, ThreeBgIntensity, ThreeBgPalette } from './components/ThreeBackground';
import { ThreeBgModal } from './components/ThreeBgModal';
import { ThreeBgWidget } from './components/ThreeBgWidget';
import { CallPitchModal } from './components/CallPitchModal';
import { TargetView } from './components/TargetView';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemePalette = ThreeBgPalette;

const TAB_KEYS = ['overview', 'target', 'stationed', 'virtual', 'call_records', 'tasks', 'time', 'ai_report'] as const;
type NavigationTab = (typeof TAB_KEYS)[number];

// Premium Apple-calibrated slide-fade variants with micro-blur and organic easing
const tabMotionVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 18 : -18,
    y: 6,
    opacity: 0,
    filter: 'blur(3px)',
  }),
  center: {
    x: 0,
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: {
      x: { type: 'spring', stiffness: 360, damping: 30, mass: 0.75 },
      y: { type: 'spring', stiffness: 360, damping: 30, mass: 0.75 },
      opacity: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
      filter: { duration: 0.20, ease: 'easeOut' },
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -14 : 14,
    y: -4,
    opacity: 0,
    filter: 'blur(2px)',
    transition: {
      x: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
      y: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
      opacity: { duration: 0.14, ease: 'easeIn' },
      filter: { duration: 0.13 },
    },
  }),
};

export default function App() {
  const teamLeaderName = "Muhammad Billal";

  const PRIMARY_LIVE_SHEET = 'https://docs.google.com/spreadsheets/d/1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys/edit#gid=0';
  const DATA_VERSION = 'kaizen_v48_nov_target_sync';

  // Snapshot initial version before any state initializers write to localStorage
  const initialSavedVersion = useMemo(() => localStorage.getItem('kaizen_data_version'), []);

  // Google Sheet URL state (connected to requested live sheet)
  const [sheetUrl, setSheetUrl] = useState<string>(() => {
    const saved = localStorage.getItem('kaizen_sheet_url');
    const CORRECT_SHEET = 'https://docs.google.com/spreadsheets/d/1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys/edit#gid=0';
    if (!saved || !saved.includes('1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys')) {
      localStorage.setItem('kaizen_sheet_url', CORRECT_SHEET);
      return CORRECT_SHEET;
    }
    return saved;
  });

  const handleUpdateSheetUrl = (newUrl: string) => {
    setSheetUrl(newUrl);
    localStorage.setItem('kaizen_sheet_url', newUrl);
  };

  // Active Navigation Tab with directional tracking for smooth slide-fade transitions
  const [activeTab, setActiveTabState] = useState<NavigationTab>('overview');
  const [tabDirection, setTabDirection] = useState<number>(1);

  const setActiveTab = useCallback((nextTabOrFn: NavigationTab | ((prev: NavigationTab) => NavigationTab)) => {
    setActiveTabState((currentTab) => {
      const nextTab = typeof nextTabOrFn === 'function' ? nextTabOrFn(currentTab) : nextTabOrFn;
      if (currentTab !== nextTab) {
        const currentIdx = TAB_KEYS.indexOf(currentTab);
        const nextIdx = TAB_KEYS.indexOf(nextTab);
        setTabDirection(nextIdx >= currentIdx ? 1 : -1);
      }
      return nextTab;
    });
  }, []);

  // User Selected Theme Mode ('light' | 'dark' | 'system') & Palette ('ocean' | 'indigo' | 'emerald' | 'slate')
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const initialized = localStorage.getItem('kaizen_theme_default_v5');
    if (!initialized) {
      localStorage.setItem('kaizen_theme_default_v5', 'true');
      localStorage.setItem('kaizen_theme', 'dark');
      return 'dark';
    }
    const saved = localStorage.getItem('kaizen_theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    return 'dark';
  });

  const [themePalette, setThemePalette] = useState<ThemePalette>(() => {
    const saved = localStorage.getItem('kaizen_theme_palette');
    if (saved === 'ocean' || saved === 'indigo' || saved === 'emerald' || saved === 'slate') return saved;
    return 'ocean';
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  const handleSelectThemeMode = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
    localStorage.setItem('kaizen_theme', mode);
  }, []);

  const handleSelectThemePalette = useCallback((palette: ThemePalette) => {
    setThemePalette(palette);
    localStorage.setItem('kaizen_theme_palette', palette);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const currentResolved = prev === 'system' ? (systemPrefersDark ? 'dark' : 'light') : prev;
      const next: ThemeMode = currentResolved === 'dark' ? 'light' : 'dark';
      localStorage.setItem('kaizen_theme', next);
      return next;
    });
  }, [systemPrefersDark]);

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      root.classList.remove('light-theme');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      root.classList.remove('light-theme');
      root.style.colorScheme = 'dark';
    }
    root.setAttribute('data-palette', themePalette);
  }, [resolvedTheme, themePalette]);

  // Persistent State with LocalStorage & Automatic Migration to fresh synced data
  const [stationedAdvisors, setStationedAdvisors] = useState<StationedAdvisor[]>(() => {
    const saved = localStorage.getItem('kaizen_stationed_advisors');
    if (initialSavedVersion !== DATA_VERSION || !saved) {
      localStorage.setItem('kaizen_data_version', DATA_VERSION);
      localStorage.setItem('kaizen_stationed_advisors', JSON.stringify(initialStationedAdvisors));
      return deduplicateStationed(initialStationedAdvisors);
    }
    try {
      const parsed = JSON.parse(saved);
      // Ensure all 12 live station advisors are present and contain active TE711 (Mir_Md Rezaul kraim)
      if (
        !Array.isArray(parsed) ||
        parsed.length < 12 ||
        !parsed.some((a: any) => a.employeeId === 'TE711') ||
        parsed.some((a: any) => a.advisorName === 'Tariqul Islam' || a.employeeId === 'TE769' || a.employeeId === 'TE800')
      ) {
        localStorage.setItem('kaizen_stationed_advisors', JSON.stringify(initialStationedAdvisors));
        return deduplicateStationed(initialStationedAdvisors);
      }
      return deduplicateStationed(parsed);
    } catch {
      return deduplicateStationed(initialStationedAdvisors);
    }
  });

  const [virtualAdvisors, setVirtualAdvisors] = useState<VirtualAdvisor[]>(() => {
    const saved = localStorage.getItem('kaizen_virtual_advisors');
    if (initialSavedVersion !== DATA_VERSION || !saved) {
      localStorage.setItem('kaizen_virtual_advisors', JSON.stringify(initialVirtualAdvisors));
      return deduplicateVirtual(initialVirtualAdvisors);
    }
    try {
      const parsed = JSON.parse(saved);
      if (
        !Array.isArray(parsed) ||
        parsed.length < 10 ||
        !parsed.some((a: any) => a.employeeId === 'TE475') ||
        parsed.some((a: any) => a.employeeId === 'TE765')
      ) {
        localStorage.setItem('kaizen_virtual_advisors', JSON.stringify(initialVirtualAdvisors));
        return deduplicateVirtual(initialVirtualAdvisors);
      }
      return deduplicateVirtual(parsed);
    } catch {
      return deduplicateVirtual(initialVirtualAdvisors);
    }
  });

  // Guarantee station and virtual datasets are never empty
  useEffect(() => {
    if (stationedAdvisors.length === 0) {
      setStationedAdvisors(initialStationedAdvisors);
    }
    if (virtualAdvisors.length === 0) {
      setVirtualAdvisors(initialVirtualAdvisors);
    }
  }, [stationedAdvisors.length, virtualAdvisors.length]);

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    const saved = localStorage.getItem('kaizen_tasks');
    if (initialSavedVersion !== DATA_VERSION || !saved) {
      return initialTasks;
    }
    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.some((t: any) => ['Tariqul Islam', 'Rafiqul Ahmed', 'Nusrat Jahan', 'Mahmudul Hasan', 'Sharmin Akter'].includes(t.assignedAdvisorName))) {
        return initialTasks;
      }
      return parsed;
    } catch {
      return initialTasks;
    }
  });

  const [timeLogs, setTimeLogs] = useState<TimeLog[]>(() => {
    const saved = localStorage.getItem('kaizen_time_logs');
    if (initialSavedVersion !== DATA_VERSION || !saved) {
      return initialTimeLogs;
    }
    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.some((l: any) => ['Tariqul Islam', 'Rafiqul Ahmed', 'Tanvir Hossain', 'Mahmudul Hasan'].includes(l.advisorName))) {
        return initialTimeLogs;
      }
      return parsed;
    } catch {
      return initialTimeLogs;
    }
  });

  const [callRecords, setCallRecords] = useState<CallRecord[]>(() => {
    const saved = localStorage.getItem('kaizen_call_records');
    if (initialSavedVersion !== DATA_VERSION || !saved) {
      return initialCallRecords;
    }
    try {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.some((r: any) => r.id === 'rec-sheet-1' || (r.recordingUrl && r.recordingUrl.includes('drive.google.com')))) {
        return initialCallRecords;
      }
      return parsed;
    } catch {
      return initialCallRecords;
    }
  });

  // Modal & Active Review States
  const [isSheetSyncOpen, setIsSheetSyncOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isPitchModalOpen, setIsPitchModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [selectedAdvisor, setSelectedAdvisor] = useState<{ advisor: StationedAdvisor | VirtualAdvisor; type: 'stationed' | 'virtual' } | null>(null);

  // Global Toast System
  const [toast, setToast] = useState<ToastData | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  // 3D Background Experiences State
  const [isThreeBgModalOpen, setIsThreeBgModalOpen] = useState(false);
  const [threeBgEnabled, setThreeBgEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('kaizen_3d_bg_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [threeBgStyle, setThreeBgStyle] = useState<ThreeBgStyle>(() => {
    const saved = localStorage.getItem('kaizen_3d_bg_style') as ThreeBgStyle;
    return saved || 'cyber_grid';
  });
  const [threeBgIntensity, setThreeBgIntensity] = useState<ThreeBgIntensity>(() => {
    const saved = localStorage.getItem('kaizen_3d_bg_intensity') as ThreeBgIntensity;
    return saved || 'balanced';
  });
  const [threeBgSpeed, setThreeBgSpeed] = useState<number>(() => {
    const saved = localStorage.getItem('kaizen_3d_bg_speed');
    return saved ? Number(saved) : 1.0;
  });
  const [threeBgInteractive, setThreeBgInteractive] = useState<boolean>(() => {
    const saved = localStorage.getItem('kaizen_3d_bg_interactive');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const handleToggleThreeBg = useCallback(() => {
    setThreeBgEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('kaizen_3d_bg_enabled', JSON.stringify(next));
      showToast(next ? '3D Background enabled' : '3D Background turned off', 'info');
      return next;
    });
  }, [showToast]);

  const handleSelectThreeBgStyle = useCallback((style: ThreeBgStyle) => {
    setThreeBgStyle(style);
    localStorage.setItem('kaizen_3d_bg_style', style);
    const styleLabelMap: Record<ThreeBgStyle, string> = {
      cyber_grid: '3D Cyber Grid',
      neural_constellation: '3D Neural Nexus',
      floating_prisms: '3D Geometric Prisms',
      starfield_warp: '3D Starfield Warp',
    };
    showToast(`3D Scene: ${styleLabelMap[style]}`, 'info');
  }, [showToast]);

  const handleSelectThreeBgIntensity = useCallback((intensity: ThreeBgIntensity) => {
    setThreeBgIntensity(intensity);
    localStorage.setItem('kaizen_3d_bg_intensity', intensity);
  }, []);

  const handleSelectThreeBgSpeed = useCallback((speed: number) => {
    setThreeBgSpeed(speed);
    localStorage.setItem('kaizen_3d_bg_speed', String(speed));
  }, []);

  const handleToggleThreeBgInteractive = useCallback(() => {
    setThreeBgInteractive((prev) => {
      const next = !prev;
      localStorage.setItem('kaizen_3d_bg_interactive', JSON.stringify(next));
      showToast(next ? 'Mouse Parallax Tilt: ON' : 'Mouse Parallax Tilt: OFF', 'info');
      return next;
    });
  }, [showToast]);

  // Global Keyboard Shortcuts (⌘K, 1-7 Tab switching)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isEditing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      // ⌘K or Ctrl+K opens Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // If user is editing a field, don't trigger tab navigation
      if (isEditing) {
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      // Quick 1-8 keys to switch tabs
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === '1') { e.preventDefault(); setActiveTab('overview'); }
        else if (e.key === '2') { e.preventDefault(); setActiveTab('target'); }
        else if (e.key === '3') { e.preventDefault(); setActiveTab('stationed'); }
        else if (e.key === '4') { e.preventDefault(); setActiveTab('virtual'); }
        else if (e.key === '5') { e.preventDefault(); setActiveTab('call_records'); }
        else if (e.key === '6') { e.preventDefault(); setActiveTab('tasks'); }
        else if (e.key === '7') { e.preventDefault(); setActiveTab('time'); }
        else if (e.key === '8') { e.preventDefault(); setActiveTab('ai_report'); }
        else if (e.key === '/') { e.preventDefault(); setIsCommandPaletteOpen(true); }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenAdvisorDetails = useCallback((advisor: StationedAdvisor | VirtualAdvisor, type: 'stationed' | 'virtual') => {
    setSelectedAdvisor({ advisor, type });
  }, []);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('kaizen_stationed_advisors', JSON.stringify(stationedAdvisors));
  }, [stationedAdvisors]);

  useEffect(() => {
    localStorage.setItem('kaizen_virtual_advisors', JSON.stringify(virtualAdvisors));
  }, [virtualAdvisors]);

  useEffect(() => {
    localStorage.setItem('kaizen_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('kaizen_time_logs', JSON.stringify(timeLogs));
  }, [timeLogs]);

  useEffect(() => {
    localStorage.setItem('kaizen_call_records', JSON.stringify(callRecords));
  }, [callRecords]);

  // Handlers for Call Records
  const handleAddCallRecord = useCallback((newRecord: Omit<CallRecord, 'id'>) => {
    const id = `rec-${Date.now()}`;
    setCallRecords((prev) => [{ ...newRecord, id }, ...prev]);
  }, []);

  const handleDeleteCallRecord = useCallback((id: string) => {
    setCallRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleUpdateCallRecord = useCallback((updated: CallRecord) => {
    setCallRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }, []);

  // Handlers for Stationed Team
  const handleUpdateStationed = useCallback((updated: StationedAdvisor) => {
    setStationedAdvisors((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  }, []);

  const handleDeleteStationed = useCallback((id: string) => {
    setStationedAdvisors((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleAddStationed = useCallback((newAdvisor: StationedAdvisor) => {
    setStationedAdvisors((prev) => [newAdvisor, ...prev]);
  }, []);

  // Handlers for Virtual Team
  const handleUpdateVirtual = useCallback((updated: VirtualAdvisor) => {
    setVirtualAdvisors((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  }, []);

  const handleDeleteVirtual = useCallback((id: string) => {
    setVirtualAdvisors((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleAddVirtual = useCallback((newAdvisor: VirtualAdvisor) => {
    setVirtualAdvisors((prev) => [newAdvisor, ...prev]);
  }, []);

  // Batch update monthly sales & call targets
  const handleBatchUpdateTargets = useCallback(
    (updates: Array<{ id: string; division: 'stationed' | 'virtual'; salesTarget: number; callTarget: number }>) => {
      const stationedMap = new Map<string, { salesTarget: number; callTarget: number }>();
      const virtualMap = new Map<string, { salesTarget: number; callTarget: number }>();

      updates.forEach((u) => {
        if (u.division === 'stationed') {
          stationedMap.set(u.id, { salesTarget: u.salesTarget, callTarget: u.callTarget });
        } else {
          virtualMap.set(u.id, { salesTarget: u.salesTarget, callTarget: u.callTarget });
        }
      });

      if (stationedMap.size > 0) {
        setStationedAdvisors((prev) =>
          prev.map((adv) => {
            const upd = stationedMap.get(adv.id);
            return upd
              ? { ...adv, advisorSalesTarget: upd.salesTarget, advisorCallTarget: upd.callTarget }
              : adv;
          })
        );
      }

      if (virtualMap.size > 0) {
        setVirtualAdvisors((prev) =>
          prev.map((adv) => {
            const upd = virtualMap.get(adv.id);
            return upd
              ? { ...adv, advisorSalesTarget: upd.salesTarget, advisorCallTarget: upd.callTarget }
              : adv;
          })
        );
      }
    },
    []
  );

  // Handlers for Tasks
  const handleAddTask = useCallback((newTask: TaskItem) => {
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  const handleAddBatchTasks = useCallback((newTasks: TaskItem[]) => {
    setTasks((prev) => [...newTasks, ...prev]);
  }, []);

  const handleUpdateTaskStatus = useCallback((id: string, newStatus: TaskItem['status']) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Handlers for Time Logs
  const handleAddLog = useCallback((newLog: TimeLog) => {
    setTimeLogs((prev) => [newLog, ...prev]);
  }, []);

  const handleDeleteLog = useCallback((id: string) => {
    setTimeLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  // Import handlers from Google Sheet / CSV (with equality check to prevent blinking)
  const handleImportStationedData = useCallback((imported: StationedAdvisor[], replace = true) => {
    const cleanImported = deduplicateStationed(imported);
    if (replace) {
      setStationedAdvisors((prev) => {
        const cleanPrev = deduplicateStationed(prev);
        if (JSON.stringify(cleanPrev) === JSON.stringify(cleanImported)) return cleanPrev;
        return cleanImported;
      });
    } else {
      setStationedAdvisors((prev) => deduplicateStationed([...cleanImported, ...prev]));
    }
  }, []);

  const handleImportVirtualData = useCallback((imported: VirtualAdvisor[], replace = true) => {
    const cleanImported = deduplicateVirtual(imported);
    if (replace) {
      setVirtualAdvisors((prev) => {
        const cleanPrev = deduplicateVirtual(prev);
        if (JSON.stringify(cleanPrev) === JSON.stringify(cleanImported)) return cleanPrev;
        return cleanImported;
      });
    } else {
      setVirtualAdvisors((prev) => deduplicateVirtual([...cleanImported, ...prev]));
    }
  }, []);

  // Dedicated custom hook for 60-second periodic auto-refresh
  const {
    isRefreshing: isAutoRefreshing,
    countdown: autoRefreshCountdown,
    refreshNow: triggerManualRefresh,
    errorMessage: autoRefreshError,
    errorType: autoRefreshErrorType,
    lastErrorAt,
    consecutiveErrors,
    isErrorDismissed,
    dismissError: dismissAutoRefreshError,
  } = useAutoRefresh({
    sheetUrl,
    onImportStationedData: handleImportStationedData,
    onImportVirtualData: handleImportVirtualData,
    intervalSeconds: 60,
    enabled: true,
  });

  const handleResetData = useCallback(() => {
    if (window.confirm("Reset all advisor records, tasks, and time logs back to default Kaizen initial data?")) {
      setStationedAdvisors(initialStationedAdvisors);
      setVirtualAdvisors(initialVirtualAdvisors);
      setTasks(initialTasks);
      setTimeLogs(initialTimeLogs);
      localStorage.removeItem('kaizen_stationed_advisors');
      localStorage.removeItem('kaizen_virtual_advisors');
      localStorage.removeItem('kaizen_tasks');
      localStorage.removeItem('kaizen_time_logs');
    }
  }, []);

  // Summary figures
  const totalStationedSales = stationedAdvisors.reduce((a, c) => a + c.finalSalesData, 0);
  const totalVirtualSales = virtualAdvisors.reduce((a, c) => a + c.finalSales, 0);
  const totalSales = totalStationedSales + totalVirtualSales;

  const avgStationedKpi = stationedAdvisors.length > 0 ? (stationedAdvisors.reduce((a, c) => a + getNumericKpi(c.totalKpiScore), 0) / stationedAdvisors.length) : 0;
  const avgVirtualKpi = virtualAdvisors.length > 0 ? (virtualAdvisors.reduce((a, c) => a + getNumericKpi(c.overallKpi), 0) / virtualAdvisors.length) : 0;
  const totalAdvisorCount = stationedAdvisors.length + virtualAdvisors.length;
  const avgKpi = totalAdvisorCount > 0 ? ((avgStationedKpi * stationedAdvisors.length) + (avgVirtualKpi * virtualAdvisors.length)) / totalAdvisorCount : 0;

  return (
    <div className="relative min-h-screen font-sans bg-transparent text-slate-900 dark:text-slate-100 selection:bg-[var(--brand-soft-bg)] selection:text-slate-900 dark:selection:text-white transition-colors duration-200 overflow-x-hidden">
      {/* 3D WebGL Background Simulation Canvas Layer */}
      <ThreeBackground
        style={threeBgStyle}
        intensity={threeBgIntensity}
        speed={threeBgSpeed}
        theme={resolvedTheme}
        palette={themePalette}
        interactive={threeBgInteractive}
        enabled={threeBgEnabled}
      />

      {/* Main App Content Layout Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Central Header Navigation */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          teamLeaderName={teamLeaderName}
          theme={resolvedTheme}
          themeMode={themeMode}
          themePalette={themePalette}
          onSelectThemeMode={handleSelectThemeMode}
          onSelectThemePalette={handleSelectThemePalette}
          onToggleTheme={handleToggleTheme}
          onOpenSheetSync={() => setIsSheetSyncOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
          onOpenPitchModal={() => setIsPitchModalOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenThreeBgModal={() => setIsThreeBgModalOpen(true)}
          threeBgEnabled={threeBgEnabled}
          threeBgStyle={threeBgStyle.replace('_', ' ').toUpperCase()}
          onShowToast={showToast}
          onResetData={handleResetData}
          stationedCount={stationedAdvisors.length}
          virtualCount={virtualAdvisors.length}
          callRecordsCount={callRecords.length}
          totalSales={totalSales}
          avgKpi={avgKpi}
          sheetUrl={sheetUrl}
          onUpdateSheetUrl={handleUpdateSheetUrl}
          onImportStationedData={handleImportStationedData}
          onImportVirtualData={handleImportVirtualData}
        />

      {/* Main Content Area */}
      <main className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-28 sm:pb-32">
        {/* Visual Error Alert Banner when Google Sheet Auto-Refresh Fails */}
        <SyncErrorAlert
          errorMessage={autoRefreshError}
          errorType={autoRefreshErrorType}
          lastErrorAt={lastErrorAt}
          consecutiveErrors={consecutiveErrors}
          isRefreshing={isAutoRefreshing}
          isErrorDismissed={isErrorDismissed}
          onRetry={triggerManualRefresh}
          onOpenSyncModal={() => setIsSheetSyncOpen(true)}
          onDismiss={dismissAutoRefreshError}
        />

        {/* Main Dynamic Tab View with Silky Smooth Slide-Fade Transition */}
        <div className="w-full overflow-x-clip min-h-[500px]">
          <AnimatePresence mode="wait" custom={tabDirection} initial={false}>
            <motion.div
              key={activeTab}
              custom={tabDirection}
              variants={tabMotionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full"
            >
              {activeTab === 'overview' && (
              <ExecutiveOverview
                stationedAdvisors={stationedAdvisors}
                virtualAdvisors={virtualAdvisors}
                tasks={tasks}
                timeLogs={timeLogs}
                callRecords={callRecords}
                onNavigateTab={(tab) => setActiveTab(tab as any)}
                onSelectAdvisor={(advisor, type) => handleOpenAdvisorDetails(advisor, type)}
              />
            )}

            {activeTab === 'target' && (
              <TargetView
                stationedAdvisors={stationedAdvisors}
                virtualAdvisors={virtualAdvisors}
                onUpdateStationed={handleUpdateStationed}
                onUpdateVirtual={handleUpdateVirtual}
                onBatchUpdateTargets={handleBatchUpdateTargets}
                onSelectAdvisor={(advisor, type) => handleOpenAdvisorDetails(advisor, type)}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'stationed' && (
              <StationedTeamView
                advisors={stationedAdvisors}
                onUpdateAdvisor={handleUpdateStationed}
                onDeleteAdvisor={handleDeleteStationed}
                onAddAdvisor={() => setIsAddModalOpen(true)}
                onSelectAdvisor={(advisor) => handleOpenAdvisorDetails(advisor, 'stationed')}
                onOpenSheetSync={() => setIsSheetSyncOpen(true)}
                onRestoreDefaultAdvisors={() => {
                  setStationedAdvisors(initialStationedAdvisors);
                  localStorage.setItem('kaizen_stationed_advisors', JSON.stringify(initialStationedAdvisors));
                  showToast('Restored all 12 live Station Advisors!', 'success');
                }}
              />
            )}

            {activeTab === 'virtual' && (
              <VirtualTeamView
                advisors={virtualAdvisors}
                onUpdateAdvisor={handleUpdateVirtual}
                onDeleteAdvisor={handleDeleteVirtual}
                onAddAdvisor={() => setIsAddModalOpen(true)}
                onSelectAdvisor={(advisor) => handleOpenAdvisorDetails(advisor, 'virtual')}
                onOpenSheetSync={() => setIsSheetSyncOpen(true)}
              />
            )}

            {activeTab === 'call_records' && (
              <CallRecordsView
                records={callRecords}
                stationedAdvisors={stationedAdvisors}
                virtualAdvisors={virtualAdvisors}
                onAddRecord={handleAddCallRecord}
                onDeleteRecord={handleDeleteCallRecord}
                onUpdateRecord={handleUpdateCallRecord}
                onSelectAdvisor={(advisor, type) => handleOpenAdvisorDetails(advisor, type)}
              />
            )}

            {activeTab === 'tasks' && (
              <TaskManager
                tasks={tasks}
                stationedAdvisors={stationedAdvisors}
                virtualAdvisors={virtualAdvisors}
                onAddTask={handleAddTask}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onDeleteTask={handleDeleteTask}
                onSelectAdvisor={(advisor, type) => handleOpenAdvisorDetails(advisor, type)}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'time' && (
              <TimeTracker
                logs={timeLogs}
                stationedAdvisors={stationedAdvisors}
                virtualAdvisors={virtualAdvisors}
                onAddLog={handleAddLog}
                onDeleteLog={handleDeleteLog}
              />
            )}

            {activeTab === 'ai_report' && (
              <AiPerformanceReport
                stationedAdvisors={stationedAdvisors}
                virtualAdvisors={virtualAdvisors}
                tasks={tasks}
                timeLogs={timeLogs}
                teamLeaderName={teamLeaderName}
                onAddTasks={handleAddBatchTasks}
                onNavigateToTasks={() => setActiveTab('tasks')}
              />
            )}
          </motion.div>
        </AnimatePresence>
        </div>

        {/* Clean Executive Footer */}
        <footer className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium bg-white/90 dark:bg-slate-900/90 px-6 py-4 rounded-xl border border-slate-200/80 dark:border-slate-800 mt-12 gap-2">
          <div>
            10 Minute School <span aria-hidden="true">·</span> Team Kaizen Operations
          </div>
          <div>
            Team Lead: <span className="text-slate-900 dark:text-slate-100 font-semibold">{teamLeaderName}</span>
          </div>
          <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
            Press ⌘K to search or 1–8 to switch views
          </div>
        </footer>
      </main>
      </div>

      {/* Floating 3D Background Quick Switcher Widget */}
      <ThreeBgWidget
        enabled={threeBgEnabled}
        onToggleEnabled={handleToggleThreeBg}
        style={threeBgStyle}
        onSelectStyle={handleSelectThreeBgStyle}
        intensity={threeBgIntensity}
        onSelectIntensity={handleSelectThreeBgIntensity}
        onOpenModal={() => setIsThreeBgModalOpen(true)}
      />

      {/* 3D Background Experiences Settings Modal */}
      <ThreeBgModal
        isOpen={isThreeBgModalOpen}
        onClose={() => setIsThreeBgModalOpen(false)}
        style={threeBgStyle}
        onSelectStyle={handleSelectThreeBgStyle}
        intensity={threeBgIntensity}
        onSelectIntensity={handleSelectThreeBgIntensity}
        speed={threeBgSpeed}
        onChangeSpeed={handleSelectThreeBgSpeed}
        interactive={threeBgInteractive}
        onToggleInteractive={handleToggleThreeBgInteractive}
        enabled={threeBgEnabled}
        onToggleEnabled={handleToggleThreeBg}
      />

      {/* Modals */}
      <GoogleSheetSyncModal
        isOpen={isSheetSyncOpen}
        onClose={() => setIsSheetSyncOpen(false)}
        onImportStationedData={handleImportStationedData}
        onImportVirtualData={handleImportVirtualData}
        sheetUrl={sheetUrl}
        onUpdateSheetUrl={handleUpdateSheetUrl}
      />

      <AddAdvisorModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddStationed={handleAddStationed}
        onAddVirtual={handleAddVirtual}
      />

      <PaymentCopyModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
      />

      <CallPitchModal
        isOpen={isPitchModalOpen}
        onClose={() => setIsPitchModalOpen(false)}
        onShowToast={showToast}
      />

      {/* Global Command Search & Action Palette (⌘K) */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        stationedAdvisors={stationedAdvisors}
        virtualAdvisors={virtualAdvisors}
        tasks={tasks}
        callRecords={callRecords}
        onSelectAdvisor={(advisor, type) => {
          setIsCommandPaletteOpen(false);
          handleOpenAdvisorDetails(advisor, type);
        }}
        onNavigateTab={(tab) => {
          setIsCommandPaletteOpen(false);
          setActiveTab(tab);
        }}
        onOpenAddModal={() => {
          setIsCommandPaletteOpen(false);
          setIsAddModalOpen(true);
        }}
        onOpenSheetSync={() => {
          setIsCommandPaletteOpen(false);
          setIsSheetSyncOpen(true);
        }}
        onOpenPaymentModal={() => {
          setIsCommandPaletteOpen(false);
          setIsPaymentModalOpen(true);
        }}
        onOpenPitchModal={() => {
          setIsCommandPaletteOpen(false);
          setIsPitchModalOpen(true);
        }}
        onOpenThreeBgModal={() => {
          setIsCommandPaletteOpen(false);
          setIsThreeBgModalOpen(true);
        }}
        onShowToast={showToast}
      />

      {/* Global Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {selectedAdvisor && (
        <AdvisorDetailModal
          advisor={selectedAdvisor.advisor}
          type={selectedAdvisor.type}
          stationedAdvisors={stationedAdvisors}
          virtualAdvisors={virtualAdvisors}
          tasks={tasks}
          timeLogs={timeLogs}
          callRecords={callRecords}
          onClose={() => setSelectedAdvisor(null)}
          onAddTask={handleAddTask}
          onAddCallRecord={handleAddCallRecord}
          onUpdate={(updated) => {
            if (selectedAdvisor.type === 'stationed') handleUpdateStationed(updated);
            else handleUpdateVirtual(updated);
          }}
        />
      )}
    </div>
  );
}

