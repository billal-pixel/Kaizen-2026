import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StationedAdvisor, VirtualAdvisor, TaskItem, TimeLog, CallRecord } from '../types';
import { getNumericKpi, formatKpiDisplay } from '../utils/sheetParser';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart,
  Pie,
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Award, 
  PhoneCall, 
  Users, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  Layers, 
  ArrowUpRight,
  Trophy,
  Crown,
  Activity,
  Zap,
  Info,
  Link2,
  ExternalLink,
  Calendar,
  LayoutGrid,
  Table as TableIcon,
  BarChart3,
  Volume2,
  VolumeX
} from 'lucide-react';
import { KaizenLogo } from './KaizenLogo';
import { ExecutiveCondensedTable } from './ExecutiveCondensedTable';
import { AnimatedLeaderboard } from './AnimatedLeaderboard';
import { AnimatedCounter } from './AnimatedCounter';
import { AdvisorKpiComparison } from './AdvisorKpiComparison';
import { TopRankAdvisorSpotlight } from './TopRankAdvisorSpotlight';
import { EditorialIllustration } from './EditorialIllustration';
import {
  HeroHorizonScene,
  KaizenBotMascot,
  LiveOpsMarquee,
  MarqueeHighlight,
  QuotaBossCard,
  DailyQuestsGrid,
  DailyQuestMetric,
  TargetJourneyMap,
  CoachingFocusWheel,
} from './ClaudeMotionKit';
import { isSoundFxEnabled, setSoundFxEnabled, playClickChime } from '../utils/soundFx';

interface ExecutiveOverviewProps {
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  tasks: TaskItem[];
  timeLogs: TimeLog[];
  callRecords?: CallRecord[];
  onNavigateTab: (tab: 'target' | 'stationed' | 'virtual' | 'tasks' | 'time' | 'call_records' | 'ai_report') => void;
  onSelectAdvisor: (advisor: any, type: 'stationed' | 'virtual') => void;
  onOpenPitchModal?: () => void;
}

const ThemedChartTooltip: React.FC<{
  active?: boolean;
  payload?: any[];
  label?: string;
  mode: 'sales_bar' | 'sales_pie' | 'tier_pie' | 'grade_bar';
  kpiTierPieData?: Array<{ name: string; pct: number }>;
}> = ({ active, payload, label, mode, kpiTierPieData = [] }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];

  return (
    <div className="bg-white/95 dark:bg-[#131720]/95 border border-stone-200 dark:border-white/[0.1] rounded-xl px-3.5 py-2.5 shadow-lg backdrop-blur-md text-xs text-stone-900 dark:text-slate-100 space-y-1">
      {mode === 'sales_bar' && (
        <>
          <div className="font-semibold text-stone-900 dark:text-white">{label}</div>
          <div className="text-[11px] text-stone-500 dark:text-slate-400">
            {item?.payload?.division} Division · KPI <span className="font-mono font-semibold text-stone-800 dark:text-slate-200">{item?.payload?.kpiDisplay}</span>
          </div>
          <div className="font-mono tabular-nums font-semibold text-[var(--brand-primary)]">
            ৳{Number(item?.value || 0).toLocaleString('en-BD')}
          </div>
        </>
      )}
      {mode === 'sales_pie' && (
        <>
          <div className="font-semibold text-stone-900 dark:text-white">{item?.name}</div>
          <div className="font-mono tabular-nums font-semibold text-[var(--brand-primary)]">
            ৳{Number(item?.value || 0).toLocaleString('en-BD')}
          </div>
        </>
      )}
      {mode === 'tier_pie' && (
        <>
          <div className="font-semibold text-stone-900 dark:text-white">{item?.name}</div>
          <div className="font-mono tabular-nums font-medium text-stone-700 dark:text-slate-300">
            {item?.value} Advisors ({kpiTierPieData.find((d) => d.name === item?.name)?.pct || 0}%)
          </div>
        </>
      )}
      {mode === 'grade_bar' && (
        <>
          <div className="font-semibold text-stone-900 dark:text-white">Grade {label}</div>
          <div className="font-mono tabular-nums font-semibold text-[var(--brand-primary)]">
            {item?.value} Advisors
          </div>
        </>
      )}
    </div>
  );
};

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  stationedAdvisors,
  virtualAdvisors,
  tasks,
  timeLogs,
  callRecords = [],
  onNavigateTab,
  onSelectAdvisor,
  onOpenPitchModal,
}) => {

  // Aggregate Metrics
  const stationedSales = stationedAdvisors.reduce((acc, c) => acc + c.finalSalesData, 0);
  const virtualSales = virtualAdvisors.reduce((acc, c) => acc + c.finalSales, 0);
  const totalSales = stationedSales + virtualSales;
  const totalTeamSalesTarget = useMemo(
    () =>
      stationedAdvisors.reduce((acc, c) => acc + (c.advisorSalesTarget || 0), 0) +
      virtualAdvisors.reduce((acc, c) => acc + (c.advisorSalesTarget || 0), 0),
    [stationedAdvisors, virtualAdvisors]
  );

  const avgStationedKpi = stationedAdvisors.length > 0 
    ? (stationedAdvisors.reduce((acc, c) => acc + getNumericKpi(c.totalKpiScore), 0) / stationedAdvisors.length) 
    : 0;
  const avgVirtualKpi = virtualAdvisors.length > 0 
    ? (virtualAdvisors.reduce((acc, c) => acc + getNumericKpi(c.overallKpi), 0) / virtualAdvisors.length) 
    : 0;
  const totalAdvisors = stationedAdvisors.length + virtualAdvisors.length;
  const overallTeamKpi = totalAdvisors > 0 
    ? ((avgStationedKpi * stationedAdvisors.length) + (avgVirtualKpi * virtualAdvisors.length)) / totalAdvisors 
    : 0;

  const totalStationedReach = stationedAdvisors.reduce((acc, c) => acc + c.avgReach, 0);
  const totalVirtualReach = virtualAdvisors.reduce((acc, c) => acc + c.reachCall, 0);
  const totalReachCalls = totalStationedReach + totalVirtualReach;
  const avgDailyReachCalls = totalAdvisors > 0 
    ? Math.round(totalReachCalls / totalAdvisors) 
    : 0;

  const activeTasks = tasks.filter((t) => t.status !== 'completed');
  const todayStr = new Date().toISOString().slice(0, 10);
  const dueTodayCount = activeTasks.filter((t) => t.dueDate <= todayStr || t.priority === 'urgent').length;
  const taskUrgencyPct = activeTasks.length > 0 ? Math.round((dueTodayCount / activeTasks.length) * 100) : 0;

  // Grade Helper function
  const getAdvisorGrade = (kpiVal: any, rawGrade?: string): string => {
    if (rawGrade && rawGrade.trim() !== '') {
      const u = rawGrade.trim().toUpperCase();
      if (['A', 'B', 'C', 'D', 'PIP'].includes(u)) return u;
      if (u === 'S' || u === 'A+') return 'A';
    }
    const num = getNumericKpi(kpiVal);
    if (num >= 80) return 'A';
    if (num >= 70) return 'B';
    if (num >= 60) return 'C';
    if (num >= 50) return 'D';
    return 'PIP';
  };

  // Top Ranked Advisors for Core Scorecard Badges
  const topAdvisorBySales = useMemo(() => {
    const list = [
      ...stationedAdvisors.map(a => ({ name: a.advisorName, val: a.finalSalesData, type: 'stationed' as const, raw: a })),
      ...virtualAdvisors.map(a => ({ name: a.advisorName, val: a.finalSales, type: 'virtual' as const, raw: a })),
    ];
    list.sort((a, b) => b.val - a.val);
    return list[0] || null;
  }, [stationedAdvisors, virtualAdvisors]);

  const topAdvisorByKpi = useMemo(() => {
    const list = [
      ...stationedAdvisors.map(a => ({ name: a.advisorName, val: getNumericKpi(a.totalKpiScore), type: 'stationed' as const, raw: a })),
      ...virtualAdvisors.map(a => ({ name: a.advisorName, val: getNumericKpi(a.overallKpi), type: 'virtual' as const, raw: a })),
    ];
    list.sort((a, b) => b.val - a.val);
    return list[0] || null;
  }, [stationedAdvisors, virtualAdvisors]);

  const topAdvisorByReach = useMemo(() => {
    const list = [
      ...stationedAdvisors.map(a => ({ name: a.advisorName, val: a.avgReach, type: 'stationed' as const, raw: a })),
      ...virtualAdvisors.map(a => ({ name: a.advisorName, val: a.reachCall, type: 'virtual' as const, raw: a })),
    ];
    list.sort((a, b) => b.val - a.val);
    return list[0] || null;
  }, [stationedAdvisors, virtualAdvisors]);

  // View Mode: 'card' (Visual Dashboard) vs 'table' (Condensed High-Density Matrix)
  const [viewMode, setViewMode] = useState<'card' | 'table'>(() => {
    try {
      const saved = localStorage.getItem('kaizen_exec_view_mode');
      return saved === 'table' ? 'table' : 'card';
    } catch {
      return 'card';
    }
  });

  const handleToggleViewMode = (mode: 'card' | 'table') => {
    setViewMode(mode);
    try {
      localStorage.setItem('kaizen_exec_view_mode', mode);
    } catch {
      // ignore
    }
  };

  // Real Advisor Revenue Contribution & Sales Distribution Data (October MTD Actuals from Sheet)
  const [salesDivisionFilter, setSalesDivisionFilter] = useState<'all' | 'stationed' | 'virtual'>('all');

  const advisorSalesRanked = useMemo(() => {
    const list: Array<{
      name: string;
      sales: number;
      division: 'Stationed' | 'Virtual';
      kpi: number;
      kpiDisplay: string;
      reach: number;
      raw: any;
      color: string;
    }> = [];

    if (salesDivisionFilter === 'all' || salesDivisionFilter === 'stationed') {
      stationedAdvisors.forEach(a => {
        list.push({
          name: a.advisorName,
          sales: a.finalSalesData,
          division: 'Stationed',
          kpi: getNumericKpi(a.totalKpiScore),
          kpiDisplay: formatKpiDisplay(a.totalKpiScore),
          reach: a.avgReach,
          raw: a,
          color: '#2563eb'
        });
      });
    }

    if (salesDivisionFilter === 'all' || salesDivisionFilter === 'virtual') {
      virtualAdvisors.forEach(a => {
        list.push({
          name: a.advisorName,
          sales: a.finalSales,
          division: 'Virtual',
          kpi: getNumericKpi(a.overallKpi),
          kpiDisplay: formatKpiDisplay(a.overallKpi),
          reach: a.reachCall,
          raw: a,
          color: '#f43f5e'
        });
      });
    }

    // Sort descending by sales
    list.sort((a, b) => b.sales - a.sales);
    return list;
  }, [stationedAdvisors, virtualAdvisors, salesDivisionFilter]);

  const salesSectionMetrics = useMemo(() => {
    const total = advisorSalesRanked.reduce((acc, a) => acc + a.sales, 0);
    const count = advisorSalesRanked.length || 1;
    const avg = Math.round(total / count);
    const top = advisorSalesRanked[0] || null;
    const activeProducers = advisorSalesRanked.filter(a => a.sales > 0).length;

    return { total, avg, top, activeProducers, count };
  }, [advisorSalesRanked]);

  // Grade Distribution Filter State (Combined, Stationed, Virtual)
  const [gradeDistributionFilter, setGradeDistributionFilter] = useState<'combined' | 'stationed' | 'virtual'>('combined');
  
  // KPI Performance Tiers Pie Chart State & Calculation
  const [kpiChartType, setKpiChartType] = useState<'pie' | 'bar'>('pie');

  const kpiTierPieData = useMemo(() => {
    let items: Array<{ kpi: any; grade?: string }> = [];
    if (gradeDistributionFilter === 'stationed') {
      items = stationedAdvisors.map(a => ({ kpi: a.totalKpiScore, grade: a.kpiGrade }));
    } else if (gradeDistributionFilter === 'virtual') {
      items = virtualAdvisors.map(a => ({ kpi: a.overallKpi, grade: typeof a.overallKpi === 'string' ? a.overallKpi : undefined }));
    } else {
      items = [
        ...stationedAdvisors.map(a => ({ kpi: a.totalKpiScore, grade: a.kpiGrade })),
        ...virtualAdvisors.map(a => ({ kpi: a.overallKpi, grade: typeof a.overallKpi === 'string' ? a.overallKpi : undefined }))
      ];
    }

    let highCount = 0;   // High Tier (≥80% or A Grade)
    let medCount = 0;    // Medium Tier (60-79% or B/C Grade)
    let lowCount = 0;    // Low Tier (<60% or D/PIP Grade)

    items.forEach(item => {
      const g = getAdvisorGrade(item.kpi, item.grade);
      const num = getNumericKpi(item.kpi);
      if (g === 'A' || num >= 80) highCount++;
      else if (g === 'B' || g === 'C' || (num >= 60 && num < 80)) medCount++;
      else lowCount++;
    });

    const total = items.length || 1;

    return [
      { name: 'High Tier (≥80%)', tier: 'High Tier', count: highCount, pct: ((highCount / total) * 100).toFixed(1), color: '#10b981', label: 'Outstanding' },
      { name: 'Medium Tier (60-79%)', tier: 'Medium Tier', count: medCount, pct: ((medCount / total) * 100).toFixed(1), color: '#6366f1', label: 'On Track' },
      { name: 'Low Tier (<60%)', tier: 'Low Tier', count: lowCount, pct: ((lowCount / total) * 100).toFixed(1), color: '#f43f5e', label: 'Needs Action' },
    ];
  }, [stationedAdvisors, virtualAdvisors, gradeDistributionFilter]);

  const gradeChartData = useMemo(() => {
    const counts: Record<string, number> = { 'A': 0, 'B': 0, 'C': 0, 'D': 0, 'PIP': 0 };

    let items: Array<{ kpi: any; grade?: string }> = [];
    if (gradeDistributionFilter === 'stationed') {
      items = stationedAdvisors.map(a => ({ kpi: a.totalKpiScore, grade: a.kpiGrade }));
    } else if (gradeDistributionFilter === 'virtual') {
      items = virtualAdvisors.map(a => ({ kpi: a.overallKpi, grade: typeof a.overallKpi === 'string' ? a.overallKpi : undefined }));
    } else {
      items = [
        ...stationedAdvisors.map(a => ({ kpi: a.totalKpiScore, grade: a.kpiGrade })),
        ...virtualAdvisors.map(a => ({ kpi: a.overallKpi, grade: typeof a.overallKpi === 'string' ? a.overallKpi : undefined }))
      ];
    }

    items.forEach(item => {
      const g = getAdvisorGrade(item.kpi, item.grade);
      if (counts[g] !== undefined) {
        counts[g]++;
      } else {
        counts[g] = 1;
      }
    });

    return Object.entries(counts).map(([grade, count]) => ({
      grade,
      count,
    }));
  }, [stationedAdvisors, virtualAdvisors, gradeDistributionFilter]);

  const salesPieData = useMemo(() => [
    { name: 'Stationed Division', value: stationedSales, color: '#2563eb' },
    { name: 'Virtual Division', value: virtualSales, color: '#f43f5e' },
  ], [stationedSales, virtualSales]);

  // Revenue comparison chart data
  const revenueChartData = [
    { name: 'Stationed Division', sales: stationedSales, color: '#2563eb' },
    { name: 'Virtual Division', sales: virtualSales, color: '#f43f5e' },
  ];

  // Leaderboard state & filter (Combined, Stationed, Virtual)
  const [leaderboardFilter, setLeaderboardFilter] = useState<'combined' | 'stationed' | 'virtual'>('combined');

  const leaderboard = useMemo(() => {
    const stationedItems = stationedAdvisors.map(a => ({
      name: a.advisorName,
      kpi: getNumericKpi(a.totalKpiScore),
      kpiDisplay: formatKpiDisplay(a.totalKpiScore),
      sales: a.finalSalesData,
      team: 'Stationed' as const,
      grade: getAdvisorGrade(a.totalKpiScore, a.kpiGrade),
      raw: a,
    }));

    const virtualItems = virtualAdvisors.map(a => {
      const numericKpi = getNumericKpi(a.overallKpi);
      return {
        name: a.advisorName,
        kpi: numericKpi,
        kpiDisplay: formatKpiDisplay(a.overallKpi),
        sales: a.finalSales,
        team: 'Virtual' as const,
        grade: getAdvisorGrade(a.overallKpi, typeof a.overallKpi === 'string' ? a.overallKpi : undefined),
        raw: a,
      };
    });

    // Merit Ranking: Sorted primarily by Sales Revenue (high to low), secondarily by KPI score
    const sortBySalesMerit = (a: { sales: number; kpi: number }, b: { sales: number; kpi: number }) => {
      if (b.sales !== a.sales) {
        return b.sales - a.sales;
      }
      return b.kpi - a.kpi;
    };

    if (leaderboardFilter === 'stationed') {
      return stationedItems.sort(sortBySalesMerit).slice(0, 5);
    }
    if (leaderboardFilter === 'virtual') {
      return virtualItems.sort(sortBySalesMerit).slice(0, 5);
    }
    return [...stationedItems, ...virtualItems].sort(sortBySalesMerit).slice(0, 5);
  }, [stationedAdvisors, virtualAdvisors, leaderboardFilter]);

  const marqueeHighlights = useMemo<MarqueeHighlight[]>(() => {
    const items: MarqueeHighlight[] = [
      {
        label: 'MTD Revenue',
        value: `৳${totalSales.toLocaleString('en-BD')}`,
        accent: 'brand',
        onClick: () => onNavigateTab('target'),
      },
      {
        label: 'Team KPI',
        value: `${overallTeamKpi.toFixed(1)}%`,
        accent: overallTeamKpi >= 80 ? 'emerald' : 'amber',
        onClick: () => onNavigateTab('ai_report'),
      },
      {
        label: 'Total Outreach',
        value: `${totalReachCalls.toLocaleString()} calls`,
        accent: 'brand',
        onClick: () => onNavigateTab('call_records'),
      },
      {
        label: 'Stationed Avg',
        value: `${avgStationedKpi.toFixed(1)}%`,
        accent: 'emerald',
        onClick: () => onNavigateTab('stationed'),
      },
      {
        label: 'Virtual Avg',
        value: `${avgVirtualKpi.toFixed(1)}%`,
        accent: 'rose',
        onClick: () => onNavigateTab('virtual'),
      },
      {
        label: 'Open Tasks',
        value: `${activeTasks.length} (${dueTodayCount} due)`,
        accent: dueTodayCount > 0 ? 'amber' : 'emerald',
        onClick: () => onNavigateTab('tasks'),
      },
    ];
    if (topAdvisorBySales) {
      items.splice(2, 0, {
        label: 'Top Closer',
        value: `${topAdvisorBySales.name.split(' ')[0]} · ৳${topAdvisorBySales.val.toLocaleString('en-BD')}`,
        accent: 'amber',
        onClick: () => onSelectAdvisor(topAdvisorBySales.raw, topAdvisorBySales.type),
      });
    }
    return items;
  }, [
    totalSales,
    overallTeamKpi,
    totalReachCalls,
    avgStationedKpi,
    avgVirtualKpi,
    activeTasks.length,
    dueTodayCount,
    topAdvisorBySales,
    onNavigateTab,
    onSelectAdvisor,
  ]);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isSoundFxEnabled());

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setSoundFxEnabled(next);
    if (next) {
      playClickChime();
    }
  };

  const dailyQuests = useMemo<DailyQuestMetric[]>(() => {
    const slab40Count =
      stationedAdvisors.filter((a) => (a.advisorSalesTarget || 0) > 0 && a.finalSalesData >= (a.advisorSalesTarget || 0) * 0.4).length +
      virtualAdvisors.filter((a) => (a.advisorSalesTarget || 0) > 0 && a.finalSales >= (a.advisorSalesTarget || 0) * 0.4).length;
    const quotaCount =
      stationedAdvisors.filter((a) => (a.advisorSalesTarget || 0) > 0).length +
      virtualAdvisors.filter((a) => (a.advisorSalesTarget || 0) > 0).length;

    const callReadyCount =
      stationedAdvisors.filter((a) => a.avgReach >= (a.advisorCallTarget || 80)).length +
      virtualAdvisors.filter((a) => a.reachCall >= (a.advisorCallTarget || 80)).length;

    const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;

    return [
      {
        id: 'quest-slab40',
        title: '40%+ Sales Slab Qualifiers',
        current: slab40Count,
        target: Math.max(1, quotaCount),
        rewardLabel: '5+ Marks Tier',
        accent: 'indigo',
        icon: 'slab',
        onClick: () => onNavigateTab('target'),
      },
      {
        id: 'quest-call-reach',
        title: 'Call Reach Target Met',
        current: callReadyCount,
        target: Math.max(1, totalAdvisors),
        rewardLabel: 'Daily Volume',
        accent: 'cyan',
        icon: 'calls',
        onClick: () => onNavigateTab('call_records'),
      },
      {
        id: 'quest-tasks-done',
        title: 'Operational Tasks Closed',
        current: completedTasksCount,
        target: Math.max(1, tasks.length),
        rewardLabel: 'Team Ops',
        accent: 'emerald',
        icon: 'tasks',
        onClick: () => onNavigateTab('tasks'),
      },
      {
        id: 'quest-call-audits',
        title: 'Logged Call Dispositions',
        current: callRecords.length,
        target: Math.max(5, callRecords.length),
        rewardLabel: 'QA Records',
        accent: 'amber',
        icon: 'audits',
        onClick: () => onNavigateTab('call_records'),
      },
    ];
  }, [stationedAdvisors, virtualAdvisors, tasks, callRecords.length, totalAdvisors, onNavigateTab]);

  const teamQuotaPct = totalTeamSalesTarget > 0 ? Math.min(100, (totalSales / totalTeamSalesTarget) * 100) : 0;

  return (
    <div className="space-y-8 sm:space-y-10 animate-fadeIn">
      {/* Executive Overview Header Card — Midnight Studio Skyline Banner */}
      <div className="executive-hub-card main-card container-box rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden transition-all">
        <HeroHorizonScene />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <EditorialIllustration
              variant="executive"
              size="sm"
              className="hidden sm:block shrink-0"
            />
            <div className="flex flex-col items-start gap-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-indigo-200/75">
                <span>Executive Overview</span>
                <span className="text-stone-300 dark:text-indigo-400/40" aria-hidden="true">·</span>
                <span>Team Kaizen Operations</span>
              </div>
              <h1 className="font-arcade card-title text-xl sm:text-2xl lg:text-[26px] font-bold text-stone-900 dark:text-white tracking-tight leading-snug">
                Executive Performance Hub
              </h1>
              <p className="subtext text-xs sm:text-sm text-stone-600 dark:text-indigo-100/80 max-w-3xl leading-relaxed">
                Real-time sales velocity, KPI benchmarks, and team operations across Stationed and Virtual divisions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0 justify-between lg:justify-end self-start lg:self-center">
            <button
              type="button"
              onClick={handleToggleSound}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                soundEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-400/40 dark:text-emerald-300'
                  : 'bg-stone-100 border-stone-200 text-stone-600 dark:bg-[#191642] dark:border-indigo-400/30 dark:text-indigo-200/80'
              }`}
              title={soundEnabled ? 'Mute UI studio sounds' : 'Enable subtle UI studio sounds'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>

            {/* View Mode Density Toggle: Cards vs Condensed Table */}
            <div id="executive-view-mode-toggle" className="flex items-center gap-1 bg-stone-100 dark:bg-[#0E0C28] p-1 rounded-xl border border-stone-200/80 dark:border-indigo-400/30">
              <button
                id="view-mode-btn-card"
                type="button"
                onClick={() => handleToggleViewMode('card')}
                className={`flex items-center gap-1.5 h-7 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'card'
                    ? 'bg-white dark:bg-[#231F5C] text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-600 dark:text-indigo-200/75 hover:text-stone-900 dark:hover:text-white'
                }`}
                title="Card View: Visual Charts, Division Cards, & Analytics Widgets"
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span>Card View</span>
              </button>
              <button
                id="view-mode-btn-table"
                type="button"
                onClick={() => handleToggleViewMode('table')}
                className={`flex items-center gap-1.5 h-7 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-[#231F5C] text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-600 dark:text-indigo-200/75 hover:text-stone-900 dark:hover:text-white'
                }`}
                title="Table View: Condensed High-Density Tabular Operational Matrix"
              >
                <TableIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Condensed Table</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickChime();
                onNavigateTab('ai_report');
              }}
              className="h-9 bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold text-xs px-4 rounded-xl shadow-[0_4px_14px_rgba(124,107,255,0.35)] flex items-center justify-center gap-1.5 transition-all active:translate-y-0.5 cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
              <span>AI Audit Report</span>
            </button>
          </div>
        </div>

        {/* Team Pace & Companion Mascot Strip */}
        <div className="relative z-10 mt-6 rounded-xl bg-stone-50/90 dark:bg-[#0D0B26]/90 border border-stone-200/80 dark:border-indigo-400/35 px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-xs">
          <div className="flex items-center gap-3.5 min-w-0">
            <KaizenBotMascot
              size={44}
              mood={overallTeamKpi >= 80 ? 'cheering' : 'happy'}
              onClick={() => onNavigateTab('ai_report')}
              title="Kaizen Studio Companion — Click for AI Audit Briefing"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-stone-900 dark:text-white">
                  December&apos;26 Team Pace
                </span>
                {topAdvisorBySales && (
                  <button
                    type="button"
                    onClick={() => onSelectAdvisor(topAdvisorBySales.raw, topAdvisorBySales.type)}
                    className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-300 hover:underline cursor-pointer"
                  >
                    Leader: {topAdvisorBySales.name.split(' ')[0]} (৳{topAdvisorBySales.val.toLocaleString('en-BD')})
                  </button>
                )}
              </div>
              <div className="text-[11px] font-mono text-stone-500 dark:text-indigo-200/75 mt-0.5 tabular-nums">
                {totalAdvisors} advisors tracked · MTD ৳{totalSales.toLocaleString('en-BD')} of ৳{totalTeamSalesTarget.toLocaleString('en-BD')}
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-md w-full space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
              <span className="text-stone-500 dark:text-indigo-200/75">Quota Velocity</span>
              <span className="font-bold text-indigo-600 dark:text-cyan-300">{teamQuotaPct.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2.5 bg-stone-200 dark:bg-[#1A1745] rounded-full overflow-hidden border border-stone-300/60 dark:border-indigo-400/25">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(teamQuotaPct > 0 ? 3 : 0, teamQuotaPct)}%` }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 kaizen-progress-shimmer"
              />
            </div>
          </div>
        </div>

        {/* 4 Core Stat Metrics */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-7 pt-7 border-t border-stone-200/80 dark:border-white/[0.08]">
          
          {/* Card 1: Total Sales Revenue */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -2 }}
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab('target')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('target');
              }
            }}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] hover:border-[var(--brand-soft-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-xl p-5 sm:p-6 transition-colors cursor-pointer group flex flex-col justify-between min-w-0 h-full"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold tracking-wide text-stone-500 dark:text-slate-400 group-hover:text-[var(--brand-primary)] transition-colors flex items-center gap-1 min-w-0 uppercase">
                  <span>Total Sales Revenue</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                </span>
                <span className="text-[11px] font-medium text-stone-500 dark:text-slate-400 shrink-0 font-mono">
                  MTD
                </span>
              </div>

              <div className="my-1.5">
                <div className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight truncate">
                  <AnimatedCounter value={totalSales} prefix="৳" />
                </div>
                <div className="text-xs text-stone-500 dark:text-slate-400 mt-1">
                  Consolidated Division Revenue
                </div>
              </div>
            </div>

            <div className="pt-3.5 mt-3 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs">
              <span className="text-stone-500 dark:text-slate-400 font-mono tabular-nums truncate">
                ST ৳{Math.round(stationedSales / 1000)}k · VT ৳{Math.round(virtualSales / 1000)}k
              </span>
              {topAdvisorBySales && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAdvisor(topAdvisorBySales.raw, topAdvisorBySales.type);
                  }}
                  className="inline-flex items-center gap-1 text-stone-700 dark:text-slate-300 hover:text-[var(--brand-primary)] font-semibold text-[11px] cursor-pointer transition-colors shrink-0"
                  title={`Top Performer: ${topAdvisorBySales.name} (৳${topAdvisorBySales.val.toLocaleString('en-BD')})`}
                >
                  <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>{topAdvisorBySales.name.split(' ')[0]}</span>
                </button>
              )}
            </div>
          </motion.div>

          {/* Card 2: Overall Team KPI */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.09, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -2 }}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] hover:border-stone-300 dark:hover:border-white/[0.14] rounded-xl p-5 sm:p-6 transition-colors flex flex-col justify-between min-w-0 h-full"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold tracking-wide text-stone-500 dark:text-slate-400 min-w-0 uppercase">
                  Overall Team KPI
                </span>
                <span className={`text-[11px] font-semibold shrink-0 ${overallTeamKpi >= 98 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {overallTeamKpi >= 98 ? 'On Target' : 'Below Target'}
                </span>
              </div>

              <div className="my-1.5">
                <div className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight truncate flex items-baseline gap-2 ${overallTeamKpi >= 98 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  <AnimatedCounter value={overallTeamKpi} decimals={1} suffix="%" />
                  <span className="text-xs font-medium text-stone-500 dark:text-slate-400 font-mono">/ 98.0%</span>
                </div>
                
                <div className="w-full mt-2.5">
                  <div className="w-full h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(overallTeamKpi > 0 ? 4 : 0, (overallTeamKpi / 98) * 100))}%` }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full kaizen-progress-shimmer ${overallTeamKpi >= 98 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    />
                  </div>
                </div>
                <div className="text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums mt-2">
                  Stationed {avgStationedKpi.toFixed(1)}% · Virtual {avgVirtualKpi.toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="pt-3.5 mt-3 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs">
              <span className="text-stone-500 dark:text-slate-400">Target <strong className="text-stone-800 dark:text-slate-200 font-semibold font-mono">98%</strong></span>
              {topAdvisorByKpi && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectAdvisor(topAdvisorByKpi.raw, topAdvisorByKpi.type);
                  }}
                  className="text-stone-600 dark:text-slate-400 hover:text-[var(--brand-primary)] truncate cursor-pointer transition-colors text-right"
                  title={`Best Performer: ${topAdvisorByKpi.name} (${topAdvisorByKpi.val.toFixed(1)}%)`}
                >
                  Best: <span className="text-[var(--brand-primary)] font-semibold">{topAdvisorByKpi.name.split(' ')[0]} ({topAdvisorByKpi.val.toFixed(1)}%)</span>
                </button>
              )}
            </div>
          </motion.div>

          {/* Card 3: Avg Reach Calls */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -2 }}
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab('call_records')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('call_records');
              }
            }}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] hover:border-[var(--brand-soft-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-xl p-5 sm:p-6 transition-colors cursor-pointer group flex flex-col justify-between min-w-0 h-full"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold tracking-wide text-stone-500 dark:text-slate-400 group-hover:text-[var(--brand-primary)] transition-colors flex items-center gap-1 min-w-0 uppercase">
                  <span>Avg Reach Calls</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                </span>
                <span className="text-[11px] font-medium text-stone-500 dark:text-slate-400 shrink-0 font-mono">
                  Per Rep
                </span>
              </div>

              <div className="my-1.5">
                <div className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight truncate flex items-baseline gap-1.5">
                  <AnimatedCounter value={avgDailyReachCalls} />
                  <span className="text-sm font-medium text-stone-400 dark:text-slate-500 font-mono">/rep</span>
                </div>
                
                <div className="w-full h-7 mt-2 flex items-center">
                  <svg className="w-full h-7 overflow-visible" viewBox="0 0 120 28" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="reachSparklineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" style={{ stopColor: 'var(--brand-primary)', stopOpacity: 0.22 }}/>
                        <stop offset="100%" style={{ stopColor: 'var(--brand-primary)', stopOpacity: 0 }}/>
                      </linearGradient>
                    </defs>
                    <path d="M 0 20 Q 20 14, 40 17 T 80 8 T 105 11 T 120 4 L 120 28 L 0 28 Z" fill="url(#reachSparklineGrad)"/>
                    <path d="M 0 20 Q 20 14, 40 17 T 80 8 T 105 11 T 120 4" fill="none" style={{ stroke: 'var(--brand-primary)' }} strokeWidth="2" strokeLinecap="round"/>
                    <circle cx="120" cy="4" r="2.2" style={{ fill: 'var(--brand-primary)' }} />
                  </svg>
                </div>
              </div>
            </div>

            <div className="pt-3.5 mt-3 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs">
              <span className="text-stone-500 dark:text-slate-400">Total Outreach</span>
              <span className="font-mono tabular-nums font-semibold text-stone-800 dark:text-slate-200">
                {totalReachCalls.toLocaleString()} calls
              </span>
            </div>
          </motion.div>

          {/* Card 4: Active Tasks Queue */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.19, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -2 }}
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab('tasks')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigateTab('tasks');
              }
            }}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] hover:border-[var(--brand-soft-border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] rounded-xl p-5 sm:p-6 transition-colors cursor-pointer group flex flex-col justify-between min-w-0 h-full"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold tracking-wide text-stone-500 dark:text-slate-400 group-hover:text-[var(--brand-primary)] transition-colors flex items-center gap-1 min-w-0 uppercase">
                  <span>Active Tasks</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                </span>
                
                <div className="flex items-center gap-1.5 shrink-0" title={`${dueTodayCount} of ${activeTasks.length} tasks due today (${taskUrgencyPct}% urgency)`}>
                  <div className="relative w-6 h-6 flex items-center justify-center">
                    <svg className="w-6 h-6 -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" className="text-stone-200 dark:text-white/[0.08]" strokeWidth="3.2" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="currentColor"
                        style={{ color: 'var(--brand-primary)' }}
                        strokeWidth="3.2"
                        strokeDasharray="88"
                        strokeDashoffset={88 - (88 * taskUrgencyPct) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[8px] font-mono tabular-nums font-semibold text-stone-700 dark:text-slate-300">{taskUrgencyPct}%</span>
                  </div>
                </div>
              </div>

              <div className="my-1.5">
                <div className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight truncate flex items-baseline gap-2">
                  <AnimatedCounter value={activeTasks.length} />
                  <span className="text-sm font-medium text-stone-400 dark:text-slate-500 font-mono">tasks</span>
                </div>
                <div className="text-xs text-stone-500 dark:text-slate-400 mt-1">
                  {dueTodayCount} due today · {activeTasks.length} open
                </div>
              </div>
            </div>

            <div className="pt-3.5 mt-3 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2 text-xs">
              <span className={`font-semibold text-[11px] ${dueTodayCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {dueTodayCount > 0 ? `${dueTodayCount} Due Today` : 'All caught up'}
              </span>
              <span className="text-stone-500 dark:text-slate-400 group-hover:text-[var(--brand-primary)] font-medium flex items-center gap-0.5">
                <span>View Queue</span>
                <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Live Operations Ticker Marquee */}
      <LiveOpsMarquee items={marqueeHighlights} className="!mt-4" />

      {/* Main Dynamic View: Card View vs Condensed Table View */}
      <AnimatePresence mode="wait">
        {viewMode === 'card' ? (
          <motion.div
            key="overview-card-view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Top 3 Advisors Dynamic Rank Spotlight Scorecards */}
            <TopRankAdvisorSpotlight
              stationedAdvisors={stationedAdvisors}
              virtualAdvisors={virtualAdvisors}
              callRecords={callRecords}
              timeLogs={timeLogs}
              onSelectAdvisor={onSelectAdvisor}
              onNavigateTab={onNavigateTab}
            />

            {/* Division Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
        {/* Stationed Team Card */}
        <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-2xs relative overflow-hidden space-y-5 hover:border-stone-300 dark:hover:border-white/[0.14] transition-all flex flex-col justify-between group">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-b border-stone-200/70 dark:border-white/[0.08] pb-4 relative z-10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/20 text-sky-600 dark:text-sky-400 rounded-xl shrink-0 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h3 className="card-title font-semibold text-stone-900 dark:text-white text-sm sm:text-base truncate">Stationed Team</h3>
                  <div className="group relative inline-flex items-center cursor-help shrink-0">
                    <Info className="w-3.5 h-3.5 text-stone-400 hover:text-sky-600 transition-colors" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-60 p-2.5 bg-stone-900 dark:bg-[#1E2433] text-white border border-white/10 rounded-xl text-[11px] shadow-xl z-20 pointer-events-none leading-tight">
                      <strong>Stationed Methodology:</strong> Tracks Avg Reach, Talktime, QA Score, Exam Marks, Briefings, Sales & KPI Grade.
                    </div>
                  </div>
                </div>
                <p className="subtext text-xs text-stone-500 dark:text-slate-400 truncate mt-0.5">On-site Advisor Hub · {stationedAdvisors.length} Members</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('stationed')}
              className="text-xs text-stone-700 dark:text-slate-200 hover:text-[var(--brand-primary)] font-semibold flex items-center gap-1 bg-stone-100 hover:bg-stone-200/70 dark:bg-[#181D28] dark:hover:bg-[#1E2433] px-3 py-1.5 rounded-lg border border-stone-200/80 dark:border-white/[0.08] transition-colors shrink-0 ml-auto cursor-pointer"
            >
              <span>Explore</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center relative z-10">
            <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] p-4 rounded-xl border border-stone-200/80 dark:border-white/[0.07] flex flex-col items-center justify-center">
              <span className="label-text text-[11px] text-stone-500 dark:text-slate-400 uppercase font-medium block mb-1">Sales</span>
              <span className="metric-value text-sm sm:text-base md:text-lg font-bold text-stone-900 dark:text-white font-mono tabular-nums truncate max-w-full">৳{stationedSales.toLocaleString('en-BD')}</span>
            </div>
            <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] p-4 rounded-xl border border-stone-200/80 dark:border-white/[0.07] flex flex-col items-center justify-center">
              <span className="label-text text-[11px] text-stone-500 dark:text-slate-400 uppercase font-medium block mb-1">Avg KPI</span>
              <span className="metric-value text-sm sm:text-base md:text-lg font-bold text-sky-600 dark:text-sky-400 font-mono tabular-nums">{avgStationedKpi.toFixed(1)}%</span>
            </div>
            <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] p-4 rounded-xl border border-stone-200/80 dark:border-white/[0.07] flex flex-col items-center justify-center">
              <span className="label-text text-[11px] text-stone-500 dark:text-slate-400 uppercase font-medium block mb-1">Avg Reach</span>
              <span className="metric-value text-sm sm:text-base md:text-lg font-bold text-stone-900 dark:text-white font-mono tabular-nums">{Math.round(totalStationedReach / (stationedAdvisors.length || 1))}</span>
            </div>
          </div>
        </div>

        {/* Virtual Team Card */}
        <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-2xs relative overflow-hidden space-y-5 hover:border-stone-300 dark:hover:border-white/[0.14] transition-all flex flex-col justify-between group">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-b border-stone-200/70 dark:border-white/[0.08] pb-4 relative z-10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl shrink-0 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h3 className="card-title font-semibold text-stone-900 dark:text-white text-sm sm:text-base truncate">Virtual Team</h3>
                  <div className="group relative inline-flex items-center cursor-help shrink-0">
                    <Info className="w-3.5 h-3.5 text-stone-400 hover:text-rose-600 transition-colors" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-60 p-2.5 bg-stone-900 dark:bg-[#1E2433] text-white border border-white/10 rounded-xl text-[11px] shadow-xl z-20 pointer-events-none leading-tight">
                      <strong>Virtual Methodology:</strong> Tracks Reach Calls, Talk Time, Meetings, Dispositions, Incentives & Total Salary.
                    </div>
                  </div>
                </div>
                <p className="subtext text-xs text-stone-500 dark:text-slate-400 truncate mt-0.5">Remote Operations Hub · {virtualAdvisors.length} Members</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('virtual')}
              className="text-xs text-stone-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 font-semibold flex items-center gap-1 bg-stone-100 hover:bg-stone-200/70 dark:bg-[#181D28] dark:hover:bg-[#1E2433] px-3 py-1.5 rounded-lg border border-stone-200/80 dark:border-white/[0.08] transition-colors shrink-0 ml-auto cursor-pointer"
            >
              <span>Explore</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center relative z-10">
            <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] p-4 rounded-xl border border-stone-200/80 dark:border-white/[0.07] flex flex-col items-center justify-center">
              <span className="label-text text-[11px] text-stone-500 dark:text-slate-400 uppercase font-medium block mb-1">Sales</span>
              <span className="metric-value text-sm sm:text-base md:text-lg font-bold text-stone-900 dark:text-white font-mono tabular-nums truncate max-w-full">৳{virtualSales.toLocaleString('en-BD')}</span>
            </div>
            <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] p-4 rounded-xl border border-stone-200/80 dark:border-white/[0.07] flex flex-col items-center justify-center">
              <span className="label-text text-[11px] text-stone-500 dark:text-slate-400 uppercase font-medium block mb-1">Overall KPI</span>
              <span className="metric-value text-sm sm:text-base md:text-lg font-bold text-rose-600 dark:text-rose-400 font-mono tabular-nums">{avgVirtualKpi.toFixed(1)}%</span>
            </div>
            <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] p-4 rounded-xl border border-stone-200/80 dark:border-white/[0.07] flex flex-col items-center justify-center">
              <span className="label-text text-[11px] text-stone-500 dark:text-slate-400 uppercase font-medium block mb-1">Reach Calls</span>
              <span className="metric-value text-sm sm:text-base md:text-lg font-bold text-stone-900 dark:text-white font-mono tabular-nums truncate max-w-full">{totalVirtualReach.toLocaleString('en-BD')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quota Boss Bar & Operational Quests */}
      <QuotaBossCard
        totalAchievedSales={totalSales}
        totalSalesQuota={totalTeamSalesTarget}
        onInspectTargets={() => onNavigateTab('target')}
      />
      <DailyQuestsGrid quests={dailyQuests} />

      {/* Interactive Milestone Adventure Map & Coaching Focus Wheel */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-7">
        <TargetJourneyMap
          totalAchievedSales={totalSales}
          totalSalesQuota={totalTeamSalesTarget}
          divisionLabel="December'26 Target Adventure Map"
        />
        <CoachingFocusWheel
          onOpenPitchModal={onOpenPitchModal}
          onNavigateTasks={() => onNavigateTab('tasks')}
        />
      </div>

      {/* Advisor Revenue Contribution */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6 transition-all">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200/70 dark:border-white/[0.08] pb-5">
          <div className="flex flex-col items-start gap-1 w-full lg:w-auto">
            <div className="flex items-center gap-2 flex-wrap">
              <BarChart3 className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
              <h3 className="font-semibold text-base text-stone-900 dark:text-white tracking-tight">
                Advisor Revenue Contribution
              </h3>
              <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                · MTD Actuals
              </span>
            </div>
            <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
              Sales revenue generated per advisor as logged in the Kaizen Master Sheet across Stationed &amp; Virtual divisions.
            </p>
          </div>

          {/* Division Filter */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#0F131B] p-1 rounded-xl border border-stone-200/80 dark:border-white/[0.08] self-start lg:self-center">
            <button
              type="button"
              onClick={() => setSalesDivisionFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                salesDivisionFilter === 'all'
                  ? 'bg-white dark:bg-[#1E2433] text-stone-900 dark:text-white shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Combined ({stationedAdvisors.length + virtualAdvisors.length})
            </button>
            <button
              type="button"
              onClick={() => setSalesDivisionFilter('stationed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                salesDivisionFilter === 'stationed'
                  ? 'bg-white dark:bg-[#1E2433] text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Stationed ({stationedAdvisors.length})
            </button>
            <button
              type="button"
              onClick={() => setSalesDivisionFilter('virtual')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                salesDivisionFilter === 'virtual'
                  ? 'bg-white dark:bg-[#1E2433] text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              Virtual ({virtualAdvisors.length})
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
            <span className="text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider block">
              Filtered MTD Revenue
            </span>
            <div className="flex flex-col items-start gap-1 mt-2">
              <span className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight">
                ৳{salesSectionMetrics.total.toLocaleString('en-BD')}
              </span>
              <span className="text-xs text-stone-500 dark:text-slate-400 font-mono">
                {salesDivisionFilter === 'all'
                  ? `ST ৳${Math.round(stationedSales / 1000)}k · VT ৳${Math.round(virtualSales / 1000)}k`
                  : `${salesDivisionFilter === 'stationed' ? 'Stationed' : 'Virtual'} Hub total`}
              </span>
            </div>
          </div>

          <div className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
            <span className="text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider block">
              Top Revenue Performer
            </span>
            <div className="flex flex-col items-start gap-1 mt-2">
              <span className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight">
                ৳{salesSectionMetrics.top ? salesSectionMetrics.top.sales.toLocaleString('en-BD') : 0}
              </span>
              <span className="text-xs text-stone-600 dark:text-slate-300 font-medium truncate">
                {salesSectionMetrics.top ? `${salesSectionMetrics.top.name} · ${salesSectionMetrics.top.division}` : 'N/A'}
              </span>
            </div>
          </div>

          <div className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
            <span className="text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider block">
              Average Revenue / Rep
            </span>
            <div className="flex flex-col items-start gap-1 mt-2">
              <span className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight">
                ৳{salesSectionMetrics.avg.toLocaleString('en-BD')}
              </span>
              <span className="text-xs text-stone-500 dark:text-slate-400">
                Per active advisor in selection
              </span>
            </div>
          </div>

          <div className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] rounded-xl p-5 flex flex-col justify-between">
            <span className="text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider block">
              Active Sales Producers
            </span>
            <div className="flex flex-col items-start gap-1 mt-2">
              <span className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight">
                {salesSectionMetrics.activeProducers} / {salesSectionMetrics.count}
              </span>
              <span className="text-xs text-stone-500 dark:text-slate-400">
                {salesSectionMetrics.count > 0
                  ? `${Math.round((salesSectionMetrics.activeProducers / salesSectionMetrics.count) * 100)}% contributing`
                  : 'No advisors selected'}
              </span>
            </div>
          </div>
        </div>

        {/* Real Bar Chart of Advisor Sales */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={advisorSalesRanked}
              margin={{ top: 10, right: 15, left: 10, bottom: 35 }}
              onClick={(state) => {
                if (state && state.activePayload && state.activePayload.length > 0) {
                  const item = state.activePayload[0].payload;
                  if (item && item.raw) {
                    onSelectAdvisor(item.raw, item.division.toLowerCase() as any);
                  }
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.12)" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                interval={0}
                angle={-40}
                textAnchor="end"
                height={50}
                tickLine={false}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
                tickLine={false}
                width={50}
              />
              <Tooltip
                cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                content={<ThemedChartTooltip mode="sales_bar" />}
              />
              <Bar dataKey="sales" radius={[4, 4, 0, 0]} className="cursor-pointer">
                {advisorSalesRanked.map((entry, index) => (
                  <Cell
                    key={`advisor-sales-cell-${index}`}
                    fill={entry.division === 'Stationed' ? '#2563eb' : '#f43f5e'}
                    className="hover:opacity-80 transition-opacity"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend & Verification Strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-stone-200/70 dark:border-white/[0.06] text-xs">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5 font-medium text-stone-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2563eb]" />
              Stationed: <span className="font-mono font-semibold">৳{stationedSales.toLocaleString('en-BD')}</span> ({stationedAdvisors.length})
            </span>
            <span className="flex items-center gap-1.5 font-medium text-stone-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#f43f5e]" />
              Virtual: <span className="font-mono font-semibold">৳{virtualSales.toLocaleString('en-BD')}</span> ({virtualAdvisors.length})
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-stone-500 dark:text-slate-400 text-[11px]">
            <Info className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span>Click any bar to inspect advisor details</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts & Leaderboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch">
        {/* Card 1: Sales Revenue Breakdown */}
        <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-2xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 min-h-[40px]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/20 text-sky-600 dark:text-sky-400 shrink-0 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="card-title font-semibold text-base text-stone-900 dark:text-white truncate">
                    Sales Revenue Share
                  </h3>
                  <p className="subtext text-xs text-stone-500 dark:text-slate-400 truncate mt-0.5">Division Split & Contribution</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-stone-700 dark:text-slate-300 font-mono tabular-nums shrink-0">
                ৳{totalSales.toLocaleString('en-BD')}
              </span>
            </div>

            <div className="flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.07] text-xs font-medium text-stone-600 dark:text-slate-300 h-9">
              <span className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full bg-sky-600 shrink-0" />
                Stationed · {stationedAdvisors.length}
              </span>
              <span className="h-3 w-px bg-stone-300 dark:bg-white/[0.1] shrink-0" />
              <span className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                Virtual · {virtualAdvisors.length}
              </span>
              <span className="h-3 w-px bg-stone-300 dark:bg-white/[0.1] shrink-0" />
              <span className="font-mono shrink-0">
                {stationedAdvisors.length + virtualAdvisors.length} Total
              </span>
            </div>

            {/* Donut Chart Visualization */}
            <div className="relative h-44 w-full flex items-center justify-center my-1">
              <ResponsiveContainer width="100%" height={176}>
                <PieChart>
                  <Pie
                    data={salesPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {salesPieData.map((entry, index) => (
                      <Cell key={`sales-pie-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ThemedChartTooltip mode="sales_pie" />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[10px] font-medium text-stone-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">Split</span>
                <span className="text-sm font-bold text-stone-900 dark:text-white font-mono leading-none tabular-nums">
                  {totalSales > 0 ? ((stationedSales / totalSales) * 100).toFixed(0) : 0}% / {totalSales > 0 ? ((virtualSales / totalSales) * 100).toFixed(0) : 0}%
                </span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400 mt-1 font-mono">
                  ST / VT
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="h-1.5 w-full bg-stone-100 dark:bg-white/[0.08] rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-sky-600 transition-all duration-500" 
                  style={{ width: `${totalSales > 0 ? (stationedSales / totalSales) * 100 : 50}%` }}
                  title={`Stationed Division: ৳${stationedSales.toLocaleString('en-BD')}`}
                />
                <div 
                  className="h-full bg-rose-500 transition-all duration-500" 
                  style={{ width: `${totalSales > 0 ? (virtualSales / totalSales) * 100 : 50}%` }}
                  title={`Virtual Division: ৳${virtualSales.toLocaleString('en-BD')}`}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-medium text-stone-600 dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-600" />
                  Stationed {totalSales > 0 ? ((stationedSales / totalSales) * 100).toFixed(1) : 0}%
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Virtual {totalSales > 0 ? ((virtualSales / totalSales) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-stone-200/70 dark:border-white/[0.06]">
            <div className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] rounded-xl p-4 flex flex-col justify-between min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold uppercase tracking-wider truncate">Stationed</span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400 shrink-0">{stationedAdvisors.length} Reps</span>
              </div>
              <p className="text-base font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight truncate my-1.5">৳{stationedSales.toLocaleString('en-BD')}</p>
              <div className="text-[11px] text-stone-500 dark:text-slate-400 flex items-baseline gap-1 pt-1 border-t border-stone-200/60 dark:border-white/[0.06]">
                <span>Avg</span>
                <strong className="text-stone-800 dark:text-slate-200 font-mono font-semibold">৳{Math.round(stationedSales / (stationedAdvisors.length || 1)).toLocaleString('en-BD')}</strong>
                <span className="text-[10px]">/rep</span>
              </div>
            </div>

            <div className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] rounded-xl p-4 flex flex-col justify-between min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold uppercase tracking-wider truncate">Virtual</span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400 shrink-0">{virtualAdvisors.length} Reps</span>
              </div>
              <p className="text-base font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight truncate my-1.5">৳{virtualSales.toLocaleString('en-BD')}</p>
              <div className="text-[11px] text-stone-500 dark:text-slate-400 flex items-baseline gap-1 pt-1 border-t border-stone-200/60 dark:border-white/[0.06]">
                <span>Avg</span>
                <strong className="text-stone-800 dark:text-slate-200 font-mono font-semibold">৳{Math.round(virtualSales / (virtualAdvisors.length || 1)).toLocaleString('en-BD')}</strong>
                <span className="text-[10px]">/rep</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: KPI Performance Tiers & Grade Distribution */}
        <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-2xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 min-h-[40px]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200/70 dark:border-teal-500/20 text-teal-600 dark:text-teal-400 shrink-0 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="card-title font-semibold text-base text-stone-900 dark:text-white truncate">
                    KPI Performance Tiers
                  </h3>
                  <p className="subtext text-xs text-stone-500 dark:text-slate-400 truncate mt-0.5">Efficiency Grades & Segmentation</p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 bg-stone-100 dark:bg-[#0F131B] p-1 rounded-lg border border-stone-200/80 dark:border-white/[0.08] shrink-0">
                <button
                  type="button"
                  onClick={() => setKpiChartType('pie')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    kpiChartType === 'pie'
                      ? 'bg-white dark:bg-[#1E2433] text-stone-900 dark:text-white shadow-xs'
                      : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  Pie
                </button>
                <button
                  type="button"
                  onClick={() => setKpiChartType('bar')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    kpiChartType === 'bar'
                      ? 'bg-white dark:bg-[#1E2433] text-stone-900 dark:text-white shadow-xs'
                      : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  Bar
                </button>
              </div>
            </div>

            {/* Division Filter Toggle Bar */}
            <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#0F131B] p-1 rounded-xl border border-stone-200/80 dark:border-white/[0.08] w-full h-9">
              {(['combined', 'stationed', 'virtual'] as const).map((filterKey) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setGradeDistributionFilter(filterKey)}
                  className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-all text-center cursor-pointer capitalize ${
                    gradeDistributionFilter === filterKey
                      ? 'bg-white dark:bg-[#1E2433] text-stone-900 dark:text-white shadow-xs'
                      : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  {filterKey}
                </button>
              ))}
            </div>

            {kpiChartType === 'pie' ? (
              <div className="space-y-2">
                <div className="relative h-44 w-full flex items-center justify-center my-1">
                  <ResponsiveContainer width="100%" height={176}>
                    <PieChart>
                      <Pie
                        data={kpiTierPieData.filter(d => d.count > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={72}
                        paddingAngle={kpiTierPieData.filter(d => d.count > 0).length > 1 ? 4 : 0}
                        dataKey="count"
                        stroke="none"
                      >
                        {kpiTierPieData.filter(d => d.count > 0).map((entry, index) => (
                          <Cell key={`kpi-tier-pie-cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ThemedChartTooltip mode="tier_pie" kpiTierPieData={kpiTierPieData} />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                    <span className="text-[10px] font-medium text-stone-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">Total</span>
                    <span className="text-sm font-bold text-stone-900 dark:text-white font-mono leading-none tabular-nums">
                      {kpiTierPieData.reduce((a, b) => a + b.count, 0)} Reps
                    </span>
                    <span className="text-[10px] text-stone-500 dark:text-slate-400 mt-1 capitalize font-mono">
                      {gradeDistributionFilter}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="h-1.5 w-full bg-stone-100 dark:bg-white/[0.08] rounded-full overflow-hidden flex">
                    {kpiTierPieData.map((tier, idx) => (
                      <div
                        key={`bar-tier-${idx}`}
                        className="h-full transition-all duration-500"
                        style={{ width: `${tier.pct}%`, backgroundColor: tier.color }}
                        title={`${tier.tier}: ${tier.count} (${tier.pct}%)`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs font-medium text-stone-600 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      High {kpiTierPieData[0]?.pct}%
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      Med {kpiTierPieData[1]?.pct}%
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      Low {kpiTierPieData[2]?.pct}%
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="h-44 w-full my-1">
                  <ResponsiveContainer width="100%" height={176}>
                    <BarChart data={gradeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.12)" vertical={false} />
                      <XAxis dataKey="grade" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} tickLine={false} />
                      <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} allowDecimals={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                        content={<ThemedChartTooltip mode="grade_bar" />}
                      />
                      <Bar dataKey="count" radius={[5, 5, 0, 0]}>
                        {gradeChartData.map((entry, index) => {
                          const semanticColors: Record<string, string> = {
                            'A': '#10b981',
                            'B': '#0284c7',
                            'C': '#f59e0b',
                            'D': '#f97316',
                            'PIP': '#e11d48',
                          };
                          return <Cell key={`cell-grade-${index}`} fill={semanticColors[entry.grade] || '#10b981'} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between text-[11px] font-medium text-stone-500 dark:text-slate-400 pt-2 border-t border-stone-200/70 dark:border-white/[0.06]">
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />A</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-sky-500" />B</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" />C/D</span>
                  <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" />PIP</span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-4 border-t border-stone-200/70 dark:border-white/[0.06]">
            {kpiTierPieData.map((tier) => (
              <div key={tier.tier} className="kpi-card bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.07] p-3 rounded-xl space-y-0.5">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: tier.color }} />
                  <span className="text-[11px] font-semibold text-stone-700 dark:text-slate-300 truncate">{tier.tier}</span>
                </div>
                <div className="text-sm font-bold text-stone-900 dark:text-white font-mono tabular-nums">
                  {tier.count} <span className="text-[10px] text-stone-500 dark:text-slate-400 font-normal">({tier.pct}%)</span>
                </div>
                <span className="text-[10px] block text-stone-500 dark:text-slate-400">{tier.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Kaizen Top Performers Leaderboard with Rich Animations */}
        <AnimatedLeaderboard
          leaderboard={leaderboard}
          leaderboardFilter={leaderboardFilter}
          setLeaderboardFilter={setLeaderboardFilter}
          stationedCount={stationedAdvisors.length}
          virtualCount={virtualAdvisors.length}
          totalCount={stationedAdvisors.length + virtualAdvisors.length}
          onSelectAdvisor={onSelectAdvisor}
        />
      </div>

      {/* Side-by-Side Advisor KPI Performance Score Comparison Feature */}
      <AdvisorKpiComparison
        stationedAdvisors={stationedAdvisors}
        virtualAdvisors={virtualAdvisors}
        onSelectAdvisor={onSelectAdvisor}
        getAdvisorGrade={getAdvisorGrade}
      />
    </motion.div>
        ) : (
          <motion.div
            key="overview-table-view"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <ExecutiveCondensedTable
              stationedAdvisors={stationedAdvisors}
              virtualAdvisors={virtualAdvisors}
              tasks={tasks}
              timeLogs={timeLogs}
              stationedSales={stationedSales}
              virtualSales={virtualSales}
              totalSales={totalSales}
              avgStationedKpi={avgStationedKpi}
              avgVirtualKpi={avgVirtualKpi}
              overallTeamKpi={overallTeamKpi}
              totalStationedReach={totalStationedReach}
              totalVirtualReach={totalVirtualReach}
              totalReachCalls={totalReachCalls}
              onNavigateTab={onNavigateTab}
              onSelectAdvisor={onSelectAdvisor}
              getAdvisorGrade={getAdvisorGrade}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

