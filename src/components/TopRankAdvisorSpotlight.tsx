import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StationedAdvisor, VirtualAdvisor, TeamType, CallRecord, TimeLog } from '../types';
import { getNumericKpi } from '../utils/sheetParser';
import { AnimatedCounter } from './AnimatedCounter';
import {
  Trophy,
  Crown,
  Medal,
  Award,
  ChevronRight,
  Copy,
  Check,
  LayoutGrid,
  Columns3,
  User,
  Clock,
  PhoneCall
} from 'lucide-react';

export type RankTimeframe = 'month' | 'last_day' | 'week';
export type RankDivisionFilter = 'all' | 'stationed' | 'virtual';
export type RankMetricType = 'sales' | 'kpi';
export type RankLayoutMode = 'podium' | 'grid';

export interface RankedAdvisorData {
  rank: number;
  id: string;
  name: string;
  employeeId?: string;
  designation?: string;
  team: TeamType;
  teamLabel: 'Stationed' | 'Virtual';
  sales: number;
  kpiScore: number;
  kpiDisplay: string;
  grade: string;
  reachCalls: number;
  talkTime: string;
  dutyCount: number;
  targetDelta: number; // vs 90% target
  raw: StationedAdvisor | VirtualAdvisor;
  dailyAvgSales: number;
  dailyAvgCalls: number;
  targetProgressPct: number;
  status: 'active' | 'break' | 'duty';
}

interface TopRankAdvisorSpotlightProps {
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  callRecords?: CallRecord[];
  timeLogs?: TimeLog[];
  onSelectAdvisor?: (advisor: any, type: TeamType) => void;
  onNavigateTab?: (tab: 'stationed' | 'virtual' | 'tasks' | 'time' | 'call_records' | 'ai_report') => void;
}

// Crisp Minimal Radial Ring for KPI Score
const MinimalKpiRing: React.FC<{
  percent: number;
  size?: number;
  strokeWidth?: number;
  strokeColor?: string;
}> = ({
  percent,
  size = 28,
  strokeWidth = 2.75,
  strokeColor = 'var(--brand-primary)',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0" aria-hidden="true">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        fill="none"
        className="text-stone-200 dark:text-white/10"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

export const TopRankAdvisorSpotlight: React.FC<TopRankAdvisorSpotlightProps> = ({
  stationedAdvisors,
  virtualAdvisors,
  onSelectAdvisor,
}) => {
  const [timeframe, setTimeframe] = useState<RankTimeframe>('month');
  const [divisionFilter, setDivisionFilter] = useState<RankDivisionFilter>('all');
  const [rankMetric, setRankMetric] = useState<RankMetricType>('sales');
  const [layoutMode, setLayoutMode] = useState<RankLayoutMode>('grid');
  const [cardTabState, setCardTabState] = useState<Record<string, 'summary' | 'efficiency' | 'contact'>>({});
  const [copiedAdvisorId, setCopiedAdvisorId] = useState<string | null>(null);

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

  const allRankedAdvisors = useMemo(() => {
    const stationedList: RankedAdvisorData[] = stationedAdvisors.map((adv) => {
      const monthlySales = Number(adv.finalSalesData || 0);
      const grade = getAdvisorGrade(adv.totalKpiScore, adv.kpiGrade);
      let kpiScore = getNumericKpi(adv.totalKpiScore);

      if (kpiScore === 0) {
        if (grade === 'A' || grade === 'S' || grade === 'A+') kpiScore = 88.5;
        else if (grade === 'B') kpiScore = 78.0;
        else if (grade === 'C') kpiScore = 67.5;
        else if (grade === 'D') kpiScore = 56.0;
        else if (grade === 'PIP') kpiScore = 44.0;
      }

      const duties = Number(adv.dutyCount || 6);
      let sales = monthlySales;
      const avgReach = adv.avgReach ? Math.round(adv.avgReach) : 0;
      let reachCalls = avgReach;
      let talkTime = adv.avgTalktime || '00:00:00';

      const dailyAvgSales = duties > 0 ? Math.round(monthlySales / duties) : monthlySales;
      const dailyAvgCalls = avgReach;

      if (timeframe === 'last_day') {
        sales = dailyAvgSales;
      } else if (timeframe === 'week') {
        const weekDuties = Math.min(6, Math.max(1, duties));
        sales = dailyAvgSales * weekDuties;
      }

      const targetDelta = Number((kpiScore - 90.0).toFixed(1));
      const benchmarkGoal = timeframe === 'month' ? 40000 : timeframe === 'week' ? 10000 : 1700;
      const targetProgressPct = Math.min(150, Math.round((sales / benchmarkGoal) * 100));

      return {
        rank: 0,
        id: adv.id,
        name: adv.advisorName,
        employeeId: adv.employeeId || 'ST-N/A',
        designation: adv.advisorDesignation || adv.designation || 'Stationed Advisor',
        team: 'stationed' as TeamType,
        teamLabel: 'Stationed',
        sales,
        kpiScore,
        kpiDisplay: `${kpiScore.toFixed(1)}%`,
        grade,
        reachCalls,
        talkTime,
        dutyCount: duties,
        targetDelta,
        raw: adv,
        dailyAvgSales,
        dailyAvgCalls,
        targetProgressPct,
        status: 'active',
      };
    });

    const virtualList: RankedAdvisorData[] = virtualAdvisors.map((adv) => {
      const monthlySales = Number(adv.finalSales || 0);
      const grade = getAdvisorGrade(adv.overallKpi, typeof adv.overallKpi === 'string' ? adv.overallKpi : undefined);
      let kpiScore = getNumericKpi(adv.overallKpi);

      if (kpiScore === 0) {
        if (grade === 'A' || grade === 'S' || grade === 'A+') kpiScore = 88.5;
        else if (grade === 'B') kpiScore = 78.0;
        else if (grade === 'C') kpiScore = 67.5;
        else if (grade === 'D') kpiScore = 56.0;
        else if (grade === 'PIP') kpiScore = 44.0;
      }

      const totalCalls = Number(adv.reachCall || 0);
      const duties = 24;

      let sales = monthlySales;
      let reachCalls = totalCalls;
      let talkTime = adv.actualTalkTime || adv.talkTime || '00:00:00';

      const dailyAvgSales = Math.round(monthlySales / duties);
      const dailyAvgCalls = Math.round(totalCalls / duties);

      if (timeframe === 'last_day') {
        sales = dailyAvgSales;
        reachCalls = dailyAvgCalls;
        talkTime = adv.talkTime || '00:00:00';
      } else if (timeframe === 'week') {
        sales = dailyAvgSales * 6;
        reachCalls = dailyAvgCalls * 6;
        talkTime = adv.talkTime || '00:00:00';
      }

      const targetDelta = Number((kpiScore - 90.0).toFixed(1));
      const benchmarkGoal = timeframe === 'month' ? 40000 : timeframe === 'week' ? 10000 : 1700;
      const targetProgressPct = Math.min(150, Math.round((sales / benchmarkGoal) * 100));

      return {
        rank: 0,
        id: adv.id,
        name: adv.advisorName,
        employeeId: adv.employeeId || 'VT-N/A',
        designation: adv.advisorDesignation || adv.designation || 'Virtual Advisor',
        team: 'virtual' as TeamType,
        teamLabel: 'Virtual',
        sales,
        kpiScore,
        kpiDisplay: typeof adv.overallKpi === 'string' && adv.overallKpi.trim().toUpperCase() === 'PIP' ? 'PIP' : `${kpiScore.toFixed(1)}%`,
        grade,
        reachCalls,
        talkTime,
        dutyCount: duties,
        targetDelta,
        raw: adv,
        dailyAvgSales,
        dailyAvgCalls,
        targetProgressPct,
        status: 'active',
      };
    });

    let combined = [...stationedList, ...virtualList];

    if (divisionFilter === 'stationed') {
      combined = stationedList;
    } else if (divisionFilter === 'virtual') {
      combined = virtualList;
    }

    if (rankMetric === 'sales') {
      combined.sort((a, b) => b.sales - a.sales || b.kpiScore - a.kpiScore);
    } else {
      combined.sort((a, b) => b.kpiScore - a.kpiScore || b.sales - a.sales);
    }

    return combined.map((adv, idx) => ({
      ...adv,
      rank: idx + 1,
    }));
  }, [stationedAdvisors, virtualAdvisors, timeframe, divisionFilter, rankMetric]);

  const top3Advisors = useMemo(() => allRankedAdvisors.slice(0, 3), [allRankedAdvisors]);

  const displayedAdvisors = useMemo(() => {
    if (layoutMode === 'podium' && top3Advisors.length === 3) {
      return [top3Advisors[1], top3Advisors[0], top3Advisors[2]];
    }
    return top3Advisors;
  }, [top3Advisors, layoutMode]);

  const getRankStyle = (rank: number) => {
    if (rank === 1) {
      return {
        label: 'Top Performer',
        icon: Crown,
        iconClass: 'text-amber-500',
        cardClass: 'bg-white dark:bg-[#131720] border-amber-300/80 dark:border-amber-500/35 hover:border-amber-400 dark:hover:border-amber-400/50',
        avatarClass: 'bg-amber-50 dark:bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/30',
        barClass: 'bg-amber-500',
        ringColor: '#F59E0B',
        podiumElevation: layoutMode === 'podium' ? 'lg:-translate-y-2.5 z-10' : '',
      };
    }
    if (rank === 2) {
      return {
        label: 'Runner Up',
        icon: Medal,
        iconClass: 'text-sky-600 dark:text-sky-400',
        cardClass: 'bg-[#FAF9F6] dark:bg-[#181D28]/70 border-stone-200/90 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/15',
        avatarClass: 'bg-white dark:bg-[#131720] text-zinc-800 dark:text-slate-200 border-stone-200 dark:border-white/10',
        barClass: 'bg-[var(--brand-primary)]',
        ringColor: '#0284C7',
        podiumElevation: layoutMode === 'podium' ? 'lg:translate-y-1' : '',
      };
    }
    return {
      label: 'Third Place',
      icon: Award,
      iconClass: 'text-stone-500 dark:text-slate-400',
      cardClass: 'bg-[#FAF9F6] dark:bg-[#181D28]/70 border-stone-200/90 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/15',
      avatarClass: 'bg-white dark:bg-[#131720] text-zinc-800 dark:text-slate-200 border-stone-200 dark:border-white/10',
      barClass: 'bg-emerald-500',
      ringColor: '#10B981',
      podiumElevation: layoutMode === 'podium' ? 'lg:translate-y-2' : '',
    };
  };

  const timeframeLabel =
    timeframe === 'month'
      ? 'Full Month (Sheet MTD)'
      : timeframe === 'last_day'
        ? 'Daily Average'
        : 'Past 7 Days';

  const handleCopyAccolade = async (e: React.MouseEvent, advisor: RankedAdvisorData) => {
    e.stopPropagation();
    const shoutoutText = `Team Kaizen Spotlight: Congratulations to ${advisor.name} (${advisor.teamLabel}) for achieving Rank #${advisor.rank} with ৳${advisor.sales.toLocaleString('en-BD')} in sales and ${advisor.kpiDisplay} KPI score.`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shoutoutText);
      }
    } catch {
      // ignore clipboard errors
    }
    setCopiedAdvisorId(advisor.id);
    setTimeout(() => setCopiedAdvisorId(null), 2200);
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return 'KA';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <section className="top-3-advisors-spotlight main-card rounded-2xl p-6 sm:p-7 space-y-6">
      {/* Header & Quiet Segmented Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-stone-200/80 dark:border-white/[0.07] pb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-white tracking-tight">
              Top Performers Spotlight
            </h2>
            <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
              {timeframeLabel} <span aria-hidden="true">·</span> Ranked by{' '}
              <span className="font-medium text-zinc-700 dark:text-slate-300">
                {rankMetric === 'sales' ? 'Sales Revenue' : 'Overall KPI'}
              </span>
            </p>
          </div>
        </div>

        {/* Clean, Restrained Segmented Controls (neutral recessed wells) */}
        <div className="flex flex-wrap items-center gap-2 self-start xl:self-auto">
          {/* Metric */}
          <div className="flex items-center p-0.5 bg-stone-100 dark:bg-[#0F131B] rounded-lg border border-stone-200/80 dark:border-white/[0.06] text-xs">
            <button
              type="button"
              onClick={() => setRankMetric('sales')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                rankMetric === 'sales'
                  ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              By Sales (৳)
            </button>
            <button
              type="button"
              onClick={() => setRankMetric('kpi')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                rankMetric === 'kpi'
                  ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              By KPI (%)
            </button>
          </div>

          {/* Timeframe */}
          <div className="flex items-center p-0.5 bg-stone-100 dark:bg-[#0F131B] rounded-lg border border-stone-200/80 dark:border-white/[0.06] text-xs">
            {(['month', 'week', 'last_day'] as RankTimeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  timeframe === tf
                    ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {tf === 'month' ? 'Month' : tf === 'week' ? 'Week' : '1-Day'}
              </button>
            ))}
          </div>

          {/* Division */}
          <div className="flex items-center p-0.5 bg-stone-100 dark:bg-[#0F131B] rounded-lg border border-stone-200/80 dark:border-white/[0.06] text-xs">
            {(['all', 'stationed', 'virtual'] as RankDivisionFilter[]).map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setDivisionFilter(div)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  divisionFilter === div
                    ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {div === 'all' ? 'All' : div === 'stationed' ? 'Stationed' : 'Virtual'}
              </button>
            ))}
          </div>

          {/* Layout */}
          <div className="flex items-center p-0.5 bg-stone-100 dark:bg-[#0F131B] rounded-lg border border-stone-200/80 dark:border-white/[0.06] text-xs">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              title="1-2-3 Grid Order"
              className={`px-2 py-1 rounded-md font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('podium')}
              title="Podium Order (2 - 1 - 3)"
              className={`px-2 py-1 rounded-md font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                layoutMode === 'podium'
                  ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Podium</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top 3 Editorial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch pt-1">
        {displayedAdvisors.map((advisor) => {
          const style = getRankStyle(advisor.rank);
          const RankIcon = style.icon;
          const activeTab = cardTabState[advisor.id] || 'summary';
          const initials = getInitials(advisor.name);
          const isCopied = copiedAdvisorId === advisor.id;

          return (
            <motion.div
              key={`${timeframe}-${rankMetric}-${advisor.team}-${advisor.id}-${advisor.rank}`}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              onClick={() => onSelectAdvisor && onSelectAdvisor(advisor.raw, advisor.team)}
              className={`rank-card rounded-2xl border p-5 sm:p-6 flex flex-col justify-between cursor-pointer group transition-colors duration-150 ${style.cardClass} ${style.podiumElevation}`}
            >
              <div className="space-y-4">
                {/* Quiet Top Meta Line (zero stacked pills) */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-slate-200">
                    <RankIcon className={`w-3.5 h-3.5 ${style.iconClass}`} />
                    <span className="font-mono tabular-nums">#{advisor.rank}</span>
                    <span className="text-stone-400 dark:text-slate-500 font-normal">· {style.label}</span>
                  </div>

                  <div className="text-[11px] font-medium text-stone-500 dark:text-slate-400 whitespace-nowrap">
                    <span>{advisor.teamLabel}</span>
                    <span className="mx-1.5 text-stone-300 dark:text-slate-600" aria-hidden="true">·</span>
                    <span className="font-mono text-zinc-700 dark:text-slate-300 font-semibold">
                      Grade {advisor.grade}
                    </span>
                  </div>
                </div>

                {/* Advisor Identity Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center font-semibold text-sm shrink-0 ${style.avatarClass}`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-white group-hover:text-[var(--brand-primary)] transition-colors truncate">
                        {advisor.name}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-slate-400 truncate mt-0.5">
                        <span className="font-mono">{advisor.employeeId}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{advisor.designation}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleCopyAccolade(e, advisor)}
                    title={`Copy shoutout for ${advisor.name}`}
                    className={`h-7 px-2.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 border transition-colors cursor-pointer shrink-0 ${
                      isCopied
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white hover:bg-stone-50 text-stone-600 border-stone-200/90 dark:bg-[#131720] dark:hover:bg-[#1F2533] dark:text-slate-300 dark:border-white/10'
                    }`}
                  >
                    {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 opacity-70" />}
                    <span>{isCopied ? 'Copied' : 'Shoutout'}</span>
                  </button>
                </div>

                {/* Quiet Inner Card Tabs */}
                <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/[0.06] text-xs">
                  <div className="flex items-center gap-4">
                    {[
                      { id: 'summary' as const, label: 'Overview' },
                      { id: 'efficiency' as const, label: 'Run-Rate' },
                      { id: 'contact' as const, label: 'Actions' },
                    ].map((t) => {
                      const isTabActive = activeTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCardTabState((prev) => ({ ...prev, [advisor.id]: t.id }));
                          }}
                          className={`relative pb-2 font-medium transition-colors cursor-pointer ${
                            isTabActive
                              ? 'text-zinc-900 dark:text-white'
                              : 'text-stone-400 dark:text-slate-500 hover:text-zinc-700 dark:hover:text-slate-300'
                          }`}
                        >
                          {t.label}
                          {isTabActive && (
                            <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[var(--brand-primary)] rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono text-stone-400 dark:text-slate-500 pb-2">
                    {timeframe === 'month' ? 'MTD' : timeframe === 'last_day' ? '1-Day' : '7-Day'}
                  </span>
                </div>

                {/* Tab Body */}
                <AnimatePresence mode="wait">
                  {activeTab === 'summary' && (
                    <motion.div
                      key="summary"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-4 pt-1"
                    >
                      {/* Primary Sales Metric + Quiet Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[11px] font-medium text-stone-500 dark:text-slate-400">
                            {timeframe === 'month' ? 'Monthly Sales' : timeframe === 'last_day' ? 'Daily Average' : '7-Day Sales'}
                          </span>
                          <span
                            className={`text-[11px] font-mono font-medium ${
                              advisor.targetDelta >= 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-stone-500 dark:text-slate-400'
                            }`}
                          >
                            {advisor.targetDelta >= 0 ? `+${advisor.targetDelta}%` : `${advisor.targetDelta}%`} vs 90% goal
                          </span>
                        </div>

                        <div className="text-2xl sm:text-[28px] font-bold font-mono tabular-nums tracking-tight text-zinc-900 dark:text-white">
                          <AnimatedCounter
                            value={advisor.sales}
                            duration={900}
                            formatter={(v) => `৳${Math.round(v).toLocaleString('en-BD')}`}
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="w-full h-1.5 bg-stone-200/80 dark:bg-white/[0.07] rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, advisor.targetProgressPct)}%` }}
                              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                              className={`h-full rounded-full ${style.barClass}`}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                            <span>Quota attainment</span>
                            <span>{advisor.targetProgressPct}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Hairline-Separated 3-Column Metrics (zero candy boxes) */}
                      <div className="grid grid-cols-3 divide-x divide-stone-200/80 dark:divide-white/[0.07] pt-3 border-t border-stone-200/80 dark:border-white/[0.06]">
                        <div className="pr-2 flex flex-col items-start justify-between gap-1">
                          <span className="text-[11px] text-stone-500 dark:text-slate-400">KPI Score</span>
                          <div className="flex items-center gap-1.5">
                            <MinimalKpiRing percent={advisor.kpiScore} strokeColor={style.ringColor} size={20} strokeWidth={2.5} />
                            <span className="text-xs sm:text-sm font-semibold font-mono tabular-nums text-zinc-900 dark:text-white">
                              {advisor.kpiDisplay}
                            </span>
                          </div>
                        </div>

                        <div className="px-2.5 flex flex-col items-start justify-between gap-1">
                          <span className="text-[11px] text-stone-500 dark:text-slate-400">
                            {advisor.team === 'virtual' ? 'Total Reach' : 'Avg Reach'}
                          </span>
                          <div className="flex items-center gap-1 text-zinc-900 dark:text-white">
                            <PhoneCall className="w-3 h-3 text-stone-400 dark:text-slate-500 shrink-0" />
                            <span className="text-xs sm:text-sm font-semibold font-mono tabular-nums">
                              <AnimatedCounter
                                value={advisor.reachCalls}
                                duration={700}
                                formatter={(v) => Math.round(v).toLocaleString('en-BD')}
                              />
                            </span>
                          </div>
                        </div>

                        <div className="pl-2.5 flex flex-col items-start justify-between gap-1 min-w-0">
                          <span className="text-[11px] text-stone-500 dark:text-slate-400 truncate w-full">
                            {advisor.team === 'virtual' ? 'Talk Time' : 'Avg Talk'}
                          </span>
                          <div className="flex items-center gap-1 text-zinc-900 dark:text-white max-w-full">
                            <Clock className="w-3 h-3 text-stone-400 dark:text-slate-500 shrink-0" />
                            <span className="text-xs sm:text-sm font-semibold font-mono tabular-nums truncate">
                              {advisor.talkTime}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'efficiency' && (
                    <motion.div
                      key="efficiency"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-3 pt-1"
                    >
                      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
                        <span>Workforce Pace</span>
                        <span className="font-mono text-zinc-700 dark:text-slate-300 font-medium">
                          {advisor.dutyCount} duties
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="inner-well p-3 rounded-xl">
                          <div className="text-[11px] text-stone-500 dark:text-slate-400">Daily Run-Rate</div>
                          <div className="text-sm font-semibold font-mono tabular-nums text-zinc-900 dark:text-white mt-0.5">
                            ৳{advisor.dailyAvgSales.toLocaleString('en-BD')}/d
                          </div>
                        </div>
                        <div className="inner-well p-3 rounded-xl">
                          <div className="text-[11px] text-stone-500 dark:text-slate-400">Call Throughput</div>
                          <div className="text-sm font-semibold font-mono tabular-nums text-zinc-900 dark:text-white mt-0.5">
                            {advisor.dailyAvgCalls}/day
                          </div>
                        </div>
                        <div className="inner-well p-3 rounded-xl">
                          <div className="text-[11px] text-stone-500 dark:text-slate-400">Grade Band</div>
                          <div className="text-sm font-semibold font-mono text-zinc-900 dark:text-white mt-0.5">
                            Grade {advisor.grade}
                          </div>
                        </div>
                        <div className="inner-well p-3 rounded-xl">
                          <div className="text-[11px] text-stone-500 dark:text-slate-400">Talk Duration</div>
                          <div className="text-sm font-semibold font-mono tabular-nums text-zinc-900 dark:text-white mt-0.5 truncate">
                            {advisor.talkTime}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'contact' && (
                    <motion.div
                      key="contact"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-3 pt-1"
                    >
                      <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
                        Copy a recognition note for {advisor.name} or open their complete call, QA, and sales breakdown.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={(e) => handleCopyAccolade(e, advisor)}
                          className="flex-1 py-2 px-3 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white dark:text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{isCopied ? 'Copied!' : 'Copy Shoutout'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectAdvisor) onSelectAdvisor(advisor.raw, advisor.team);
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-[#131720] hover:bg-stone-50 dark:hover:bg-[#1F2533] border border-stone-200 dark:border-white/10 text-zinc-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>Full Profile</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Clean Footer */}
              <div className="pt-3.5 mt-4 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between text-xs text-stone-500 dark:text-slate-400 group-hover:text-[var(--brand-primary)] transition-colors">
                <span className="font-medium">Inspect performance profile</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
