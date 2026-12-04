import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  ArrowUpDown,
  Check,
  X,
  ChevronRight,
  RotateCcw,
  Download,
  Award,
  Sparkles
} from 'lucide-react';
import { StationedAdvisor, VirtualAdvisor } from '../types';
import {
  DECEMBER_2026_TARGETS,
  TARGET_MONTH_LABEL,
  TargetDivisionGroup,
  getKpiSlabStatus,
  getMonthlyTargetForAdvisor,
  matchesTargetTier,
  MonthlyTargetTier,
} from '../data/monthlyTargets';
import { EditorialIllustration } from './EditorialIllustration';
import { HeroHorizonScene, QuotaBossCard, TargetJourneyMap } from './ClaudeMotionKit';

interface TargetViewProps {
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  onBatchUpdateTargets: (
    updates: Array<{ id: string; division: 'stationed' | 'virtual'; salesTarget: number; callTarget: number }>
  ) => void;
  onSelectAdvisor: (advisor: StationedAdvisor | VirtualAdvisor, type: 'stationed' | 'virtual') => void;
  onShowToast?: (message: string, type?: 'success' | 'info' | 'warning') => void;
}

type DivisionFilter = 'all' | 'stationed' | 'virtual';
type SortKey = 'attainment' | 'callAttainment' | 'target' | 'achieved' | 'gap';

interface UnifiedTargetRow {
  id: string;
  employeeId: string;
  advisorName: string;
  designation: string;
  subTeam: string;
  division: 'stationed' | 'virtual';
  salesTarget: number;
  achievedSales: number;
  callTarget: number;
  achievedCalls: number;
  remainingGap: number;
  attainmentPct: number;
  kpiScore: string | number;
  kpiGrade: string;
  rawAdvisor: StationedAdvisor | VirtualAdvisor;
}

export const TargetView: React.FC<TargetViewProps> = ({
  stationedAdvisors,
  virtualAdvisors,
  onBatchUpdateTargets,
  onSelectAdvisor,
  onShowToast,
}) => {
  const [divisionFilter, setDivisionFilter] = useState<DivisionFilter>('all');
  const [subTeamFilter, setSubTeamFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortKey>('attainment');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [matrixTeamFilter, setMatrixTeamFilter] = useState<'all' | TargetDivisionGroup>('all');

  // Build unified rows
  const allRows = useMemo<UnifiedTargetRow[]>(() => {
    const stationedRows: UnifiedTargetRow[] = stationedAdvisors.map((adv) => {
      const target = adv.advisorSalesTarget ?? 0;
      const achieved = adv.finalSalesData ?? 0;
      const callTarget = adv.advisorCallTarget ?? 80;
      const achievedCalls = adv.avgReach ?? 0;
      const gap = Math.max(0, target - achieved);
      const attainment = target > 0 ? (achieved / target) * 100 : 0;

      return {
        id: adv.id,
        employeeId: adv.employeeId || '—',
        advisorName: adv.advisorName,
        designation: adv.advisorDesignation || adv.designation || 'Advisor',
        subTeam: adv.subTeam || 'General',
        division: 'stationed',
        salesTarget: target,
        achievedSales: achieved,
        callTarget,
        achievedCalls,
        remainingGap: gap,
        attainmentPct: attainment,
        kpiScore: adv.totalKpiScore,
        kpiGrade: adv.kpiGrade,
        rawAdvisor: adv,
      };
    });

    const virtualRows: UnifiedTargetRow[] = virtualAdvisors.map((adv) => {
      const target = adv.advisorSalesTarget ?? 0;
      const achieved = adv.finalSales ?? 0;
      const callTarget = adv.advisorCallTarget ?? 100;
      const achievedCalls = adv.reachCall ?? 0;
      const gap = Math.max(0, target - achieved);
      const attainment = target > 0 ? (achieved / target) * 100 : 0;

      return {
        id: adv.id,
        employeeId: adv.employeeId || '—',
        advisorName: adv.advisorName,
        designation: adv.advisorDesignation || adv.designation || 'Virtual Advisor',
        subTeam: adv.subTeam || 'Virtual',
        division: 'virtual',
        salesTarget: target,
        achievedSales: achieved,
        callTarget,
        achievedCalls,
        remainingGap: gap,
        attainmentPct: attainment,
        kpiScore: adv.overallKpi,
        kpiGrade: typeof adv.overallKpi === 'string' ? adv.overallKpi : '—',
        rawAdvisor: adv,
      };
    });

    return [...stationedRows, ...virtualRows];
  }, [stationedAdvisors, virtualAdvisors]);

  // Available sub-teams
  const subTeams = useMemo(() => {
    const set = new Set<string>();
    allRows.forEach((r) => {
      if (divisionFilter === 'all' || r.division === divisionFilter) {
        if (r.subTeam) set.add(r.subTeam);
      }
    });
    return ['all', ...Array.from(set)];
  }, [allRows, divisionFilter]);

  // Filtered & sorted rows
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows
      .filter((r) => {
        if (divisionFilter !== 'all' && r.division !== divisionFilter) return false;
        if (subTeamFilter !== 'all' && r.subTeam.toLowerCase() !== subTeamFilter.toLowerCase()) return false;
        if (q) {
          const matchName = r.advisorName.toLowerCase().includes(q);
          const matchId = r.employeeId.toLowerCase().includes(q);
          const matchSub = r.subTeam.toLowerCase().includes(q);
          if (!matchName && !matchId && !matchSub) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortBy === 'attainment') diff = a.attainmentPct - b.attainmentPct;
        else if (sortBy === 'callAttainment') {
          const callA = a.callTarget > 0 ? (a.achievedCalls / a.callTarget) * 100 : 0;
          const callB = b.callTarget > 0 ? (b.achievedCalls / b.callTarget) * 100 : 0;
          diff = callA - callB;
        }
        else if (sortBy === 'target') diff = a.salesTarget - b.salesTarget;
        else if (sortBy === 'achieved') diff = a.achievedSales - b.achievedSales;
        else if (sortBy === 'gap') diff = a.remainingGap - b.remainingGap;
        return sortDir === 'desc' ? -diff : diff;
      });
  }, [allRows, divisionFilter, subTeamFilter, searchQuery, sortBy, sortDir]);

  // Main Team (Station vs Virtual) breakdown
  const mainTeamBreakdown = useMemo(() => {
    const divisions: Array<{ key: 'stationed' | 'virtual'; label: string }> = [
      { key: 'stationed', label: 'Station Team' },
      { key: 'virtual', label: 'Virtual Team' },
    ];
    return divisions.map(({ key, label }) => {
      const rows = allRows.filter((r) => r.division === key);
      const salesTarget = rows.reduce((acc, r) => acc + r.salesTarget, 0);
      const achievedSales = rows.reduce((acc, r) => acc + r.achievedSales, 0);
      const callTarget = rows.reduce((acc, r) => acc + r.callTarget, 0);
      const achievedCalls = rows.reduce((acc, r) => acc + r.achievedCalls, 0);
      return {
        key,
        label,
        count: rows.length,
        salesTarget,
        achievedSales,
        callTarget,
        achievedCalls,
      };
    });
  }, [allRows]);

  // Sub-team breakdown cards (for rows with targets or stationed sub-teams)
  const subTeamBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { name: string; count: number; target: number; achieved: number; callTarget: number; achievedCalls: number }
    >();
    filteredRows.forEach((r) => {
      const key = r.subTeam || 'General';
      const existing = map.get(key) || {
        name: key,
        count: 0,
        target: 0,
        achieved: 0,
        callTarget: 0,
        achievedCalls: 0,
      };
      existing.count += 1;
      existing.target += r.salesTarget;
      existing.achieved += r.achievedSales;
      existing.callTarget += r.callTarget;
      existing.achievedCalls += r.achievedCalls;
      map.set(key, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.target - a.target);
  }, [filteredRows]);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(key);
      setSortDir('desc');
    }
  };

  const filteredSummary = useMemo(() => {
    const totalSalesTarget = filteredRows.reduce((acc, r) => acc + r.salesTarget, 0);
    const totalAchievedSales = filteredRows.reduce((acc, r) => acc + r.achievedSales, 0);
    const attainmentPct = totalSalesTarget > 0 ? (totalAchievedSales / totalSalesTarget) * 100 : 0;
    return {
      totalSalesTarget,
      totalAchievedSales,
      attainmentPct,
    };
  }, [filteredRows]);

  const handleExportTargetsCsv = () => {
    const headers = [
      'Employee ID',
      'Advisor Name',
      'Division',
      'Sub-Team',
      'Sales Target (BDT)',
      'Achieved Sales (BDT)',
      'Sales Attainment (%)',
      'Remaining Gap (BDT)',
      'Call Target',
      'Achieved Calls',
      'Call Attainment (%)',
    ];
    const csvRows = filteredRows.map((row) => {
      const callPct = row.callTarget > 0 ? ((row.achievedCalls / row.callTarget) * 100).toFixed(1) : '0.0';
      return [
        `"${row.employeeId}"`,
        `"${row.advisorName.replace(/"/g, '""')}"`,
        `"${row.division}"`,
        `"${row.subTeam}"`,
        row.salesTarget,
        row.achievedSales,
        row.attainmentPct.toFixed(1),
        row.remainingGap,
        row.callTarget,
        row.achievedCalls,
        callPct,
      ].join(',');
    });
    const csv = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kaizen_targets_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast?.(`Exported ${filteredRows.length} advisor target records to CSV`, 'success');
  };

  const hasActiveFilters = divisionFilter !== 'all' || subTeamFilter !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Advisor Target & Attainment Table (Top Section) */}
      <motion.section
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="main-card bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xs"
      >
        {/* Compact Quiet Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 text-xs text-stone-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-bold uppercase tracking-wider text-[11px] text-[var(--brand-primary)]">
              {TARGET_MONTH_LABEL} Targets
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              <strong className="text-stone-800 dark:text-slate-200 font-semibold">{filteredRows.length}</strong>{' '}
              {filteredRows.length === 1 ? 'advisor' : 'advisors'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
            <span>
              Quota:{' '}
              <strong className="text-stone-800 dark:text-slate-200 font-semibold">
                ৳{filteredSummary.totalSalesTarget.toLocaleString()}
              </strong>
            </span>
            <span aria-hidden="true" className="text-stone-300 dark:text-white/15">·</span>
            <span>
              Achieved:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">
                ৳{filteredSummary.totalAchievedSales.toLocaleString()}
              </strong>{' '}
              <span className="text-stone-500 dark:text-slate-400">
                ({filteredSummary.attainmentPct.toFixed(1)}%)
              </span>
            </span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-white/[0.08]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by advisor name, TE ID, or sub-team..."
              className="w-full pl-10 pr-8 py-2 bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl text-xs sm:text-sm text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[var(--brand-primary)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear target advisor search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-white p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Division Segmented Filter */}
            <div className="flex items-center p-1 bg-stone-100 dark:bg-[#0F131B] rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
              {(['all', 'stationed', 'virtual'] as DivisionFilter[]).map((div) => {
                const label = div === 'all' ? 'All Teams' : div === 'stationed' ? 'Station' : 'Virtual';
                const active = divisionFilter === div;
                return (
                  <button
                    key={div}
                    type="button"
                    onClick={() => {
                      setDivisionFilter(div);
                      setSubTeamFilter('all');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                        : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Sub-Team Segmented Filter */}
            <div className="flex items-center p-1 bg-stone-100 dark:bg-[#0F131B] rounded-xl border border-stone-200/80 dark:border-white/[0.08] overflow-x-auto">
              {subTeams.map((st) => {
                const active = subTeamFilter.toLowerCase() === st.toLowerCase();
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSubTeamFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                        : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {st === 'all' ? 'All Sub-Teams' : st}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDivisionFilter('all');
                  setSubTeamFilter('all');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#181D28] text-xs font-semibold text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Clear search & division filters"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportTargetsCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#181D28] hover:bg-stone-100 dark:hover:bg-[#1f2634] text-xs font-semibold text-stone-700 dark:text-slate-200 transition-colors cursor-pointer"
              title="Export filtered target metrics as CSV"
            >
              <Download className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200/80 dark:border-white/[0.08] text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                <th className="py-3.5 px-3 w-10">#</th>
                <th className="py-3.5 px-3">Advisor</th>
                <th className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('target')}
                    className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Sales Target</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('achieved')}
                    className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Achieved Sales</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('gap')}
                    className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Remaining Gap</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3 min-w-[165px]">
                  <button
                    type="button"
                    onClick={() => handleSort('callAttainment')}
                    className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Calls Progress</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3 min-w-[175px]">
                  <button
                    type="button"
                    onClick={() => handleSort('attainment')}
                    className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Sales Progress</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 dark:divide-white/[0.06] text-sm">
              {filteredRows.map((row, idx) => {
                const callPctRaw = row.callTarget > 0 ? (row.achievedCalls / row.callTarget) * 100 : 0;
                const callPctClamped = Math.min(100, Math.max(0, callPctRaw));
                const salesPctClamped = Math.min(100, Math.max(0, row.attainmentPct));

                const getProgressColors = (pct: number) => {
                  if (pct >= 80) {
                    return {
                      text: 'text-emerald-600 dark:text-emerald-400',
                      bar: 'bg-emerald-500',
                    };
                  }
                  if (pct >= 40) {
                    return {
                      text: 'text-sky-600 dark:text-sky-400',
                      bar: 'bg-sky-500',
                    };
                  }
                  if (pct > 0) {
                    return {
                      text: 'text-amber-600 dark:text-amber-400',
                      bar: 'bg-amber-500',
                    };
                  }
                  return {
                    text: 'text-rose-600 dark:text-rose-400',
                    bar: 'bg-rose-500',
                  };
                };

                const callColors = getProgressColors(callPctRaw);
                const salesColors = getProgressColors(row.attainmentPct);

                return (
                  <tr
                    key={row.id}
                    onClick={() => onSelectAdvisor(row.rawAdvisor, row.division)}
                    className="hover:bg-stone-50/90 dark:hover:bg-[#181D28]/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-4 px-3 font-mono text-xs font-semibold text-stone-400 dark:text-slate-500">
                      {String(idx + 1).padStart(2, '0')}
                    </td>

                    <td className="py-4 px-3">
                      <div className="font-semibold text-stone-900 dark:text-white group-hover:text-[var(--brand-primary)] transition-colors">
                        {row.advisorName}
                      </div>
                      <div className="text-xs text-stone-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono font-semibold text-stone-600 dark:text-slate-300">{row.employeeId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{row.subTeam}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{row.division}</span>
                      </div>
                    </td>

                    <td className="py-4 px-3 font-mono tabular-nums font-semibold text-stone-900 dark:text-slate-100">
                      {row.salesTarget > 0 ? `৳${row.salesTarget.toLocaleString()}` : '—'}
                    </td>

                    <td className="py-4 px-3 font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                      ৳{row.achievedSales.toLocaleString()}
                    </td>

                    <td className="py-4 px-3 font-mono tabular-nums font-medium text-stone-600 dark:text-slate-300">
                      {row.salesTarget > 0 ? `৳${row.remainingGap.toLocaleString()}` : '—'}
                    </td>

                    {/* Compact Color-Coded Calls Progress Bar */}
                    <td className="py-4 px-3 font-mono tabular-nums text-xs">
                      {row.callTarget > 0 ? (
                        <div className="space-y-1 max-w-[150px]">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-stone-800 dark:text-slate-200">
                              {row.achievedCalls}
                              <span className="text-stone-400 dark:text-slate-500 font-normal">/{row.callTarget}</span>
                            </span>
                            <span className={`font-semibold ${callColors.text}`}>
                              {callPctRaw.toFixed(0)}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-200/80 dark:bg-white/[0.08] rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${callPctClamped}%` }}
                              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                              className={`h-full rounded-full kaizen-progress-shimmer ${callColors.bar}`}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400 dark:text-slate-500">No call quota</span>
                      )}
                    </td>

                    {/* Compact Color-Coded Sales Progress Bar + Dec '26 KPI Slab */}
                    <td className="py-4 px-3 font-mono tabular-nums text-xs">
                      {row.salesTarget > 0 ? (() => {
                        const rowSlab = getKpiSlabStatus(row.achievedSales, row.salesTarget);
                        return (
                          <div className="space-y-1 max-w-[165px]">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className={`font-semibold ${salesColors.text}`}>
                                {row.attainmentPct.toFixed(1)}%
                              </span>
                              <span className="font-medium text-stone-500 dark:text-slate-400">
                                {rowSlab.marksLabel}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-stone-200/80 dark:bg-white/[0.08] rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${salesPctClamped}%` }}
                                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                className={`h-full rounded-full kaizen-progress-shimmer ${salesColors.bar}`}
                              />
                            </div>
                          </div>
                        );
                      })() : (
                        <span className="text-xs text-stone-400 dark:text-slate-500">No sales quota</span>
                      )}
                    </td>

                    <td className="py-4 px-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAdvisor(row.rawAdvisor, row.division);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-stone-500 dark:text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <EditorialIllustration variant="empty" size="sm" />
                      <p>No advisors match the selected target filters.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setDivisionFilter('all');
                          setSubTeamFilter('all');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear All Filters</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.section>

      {/* Quota Boss Progress & Interactive Milestone Adventure Map */}
      <QuotaBossCard
        totalAchievedSales={filteredSummary.totalAchievedSales}
        totalSalesQuota={filteredSummary.totalSalesTarget}
      />
      <TargetJourneyMap
        totalAchievedSales={filteredSummary.totalAchievedSales}
        totalSalesQuota={filteredSummary.totalSalesTarget}
        divisionLabel={`${TARGET_MONTH_LABEL} Target Adventure Map`}
      />

      {/* Monthly Sales Target | December'26 Official Matrix */}
      {(() => {
        const visibleTiers =
          matrixTeamFilter === 'all'
            ? DECEMBER_2026_TARGETS
            : DECEMBER_2026_TARGETS.filter((t) => t.team === matrixTeamFilter);

        const matchedAllCount = allRows.filter(
          (r) => getMonthlyTargetForAdvisor(r.division, r.subTeam) > 0
        ).length;

        const outOfSyncCount = allRows.filter((r) => {
          const official = getMonthlyTargetForAdvisor(r.division, r.subTeam);
          return official > 0 && r.salesTarget !== official;
        }).length;

        const handleApplyAllDecTargets = () => {
          const updates = allRows
            .map((r) => {
              const official = getMonthlyTargetForAdvisor(r.division, r.subTeam);
              if (official <= 0) return null;
              return {
                id: r.id,
                division: r.division,
                salesTarget: official,
                callTarget: r.callTarget,
              };
            })
            .filter((u): u is { id: string; division: 'stationed' | 'virtual'; salesTarget: number; callTarget: number } => Boolean(u));

          if (updates.length === 0) return;
          onBatchUpdateTargets(updates);
          onShowToast?.(
            `Applied ${TARGET_MONTH_LABEL} targets across ${updates.length} Station & Virtual advisors`,
            'success'
          );
        };

        const handleApplySingleTier = (tier: MonthlyTargetTier) => {
          const matchedRows = allRows.filter((r) => matchesTargetTier(tier, r.division, r.subTeam));
          if (matchedRows.length === 0) return;
          onBatchUpdateTargets(
            matchedRows.map((r) => ({
              id: r.id,
              division: r.division,
              salesTarget: tier.targetPerAdvisor,
              callTarget: r.callTarget,
            }))
          );
          onShowToast?.(
            `Applied ${tier.team} · ${tier.advisorType} quota (৳${tier.targetPerAdvisor.toLocaleString()}) to ${matchedRows.length} advisors`,
            'success'
          );
        };

        const getTeamTextClass = (team: TargetDivisionGroup) => {
          if (team === 'Station') {
            return { text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' };
          }
          if (team === 'CLM') {
            return { text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' };
          }
          return { text: 'text-orange-600 dark:text-orange-400', dot: 'bg-orange-500' };
        };

        return (
          <section className="main-card relative overflow-hidden bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
            <HeroHorizonScene className="opacity-35 dark:opacity-50" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-stone-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-4 min-w-0">
                <EditorialIllustration
                  variant="target"
                  size="sm"
                  className="hidden sm:block shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-slate-400">
                    <Award className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                    <span className="uppercase tracking-wider text-[var(--brand-primary)] font-bold">
                      Monthly Sales Target | {TARGET_MONTH_LABEL}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Official KPI Mark Slabs</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white tracking-tight mt-1">
                    Division &amp; Sub-Team Target Matrix
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400 mt-0.5">
                    Standard per-advisor monthly quotas and 40%–100% KPI thresholds across Station, CLM, and Virtual divisions ({matchedAllCount} roster advisors).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="flex items-center p-1 bg-stone-100 dark:bg-[#0F131B] rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
                  {(['all', 'Station', 'CLM', 'Virtual'] as const).map((team) => {
                    const active = matrixTeamFilter === team;
                    return (
                      <button
                        key={team}
                        type="button"
                        onClick={() => setMatrixTeamFilter(team)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                            : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        {team === 'all' ? 'All Teams' : team}
                      </button>
                    );
                  })}
                </div>

                {matchedAllCount > 0 && outOfSyncCount > 0 && (
                  <button
                    type="button"
                    onClick={handleApplyAllDecTargets}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Apply Dec &apos;26 Targets ({outOfSyncCount} update{outOfSyncCount === 1 ? '' : 's'})
                    </span>
                  </button>
                )}

                {matchedAllCount > 0 && outOfSyncCount === 0 && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <Check className="w-3.5 h-3.5" />
                    <span>All Dec &apos;26 quotas synced</span>
                  </span>
                )}
              </div>
            </div>

            <div className="relative z-10 overflow-x-auto">
              <table className="w-full text-left border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-stone-200/80 dark:border-white/[0.08] text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                    <th className="py-2.5 px-3" rowSpan={2}>Team</th>
                    <th className="py-2.5 px-3" rowSpan={2}>Advisor Type</th>
                    <th className="py-2.5 px-3 text-right" rowSpan={2}>Target Amount</th>
                    <th className="py-2.5 px-3 text-center" rowSpan={2}>FTE</th>
                    <th className="py-2 px-3 text-center bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-b border-emerald-200/70 dark:border-emerald-900/60" colSpan={3}>
                      Full KPI
                    </th>
                    <th className="py-2 px-3 text-center bg-sky-50/70 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 border-b border-sky-200/70 dark:border-sky-900/60">
                      30 Marks
                    </th>
                    <th className="py-2 px-3 text-center bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-b border-amber-200/70 dark:border-amber-900/60">
                      15 Marks
                    </th>
                    <th className="py-2 px-3 text-center bg-orange-50/70 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 border-b border-orange-200/70 dark:border-orange-900/60">
                      5 Marks
                    </th>
                    <th className="py-2.5 px-3 text-right" rowSpan={2}>Roster</th>
                  </tr>
                  <tr className="border-b border-stone-200/80 dark:border-white/[0.08] text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                    <th className="py-2 px-3 text-right bg-emerald-50/40 dark:bg-emerald-950/15">Target / Advisor</th>
                    <th className="py-2 px-3 text-right bg-emerald-50/40 dark:bg-emerald-950/15">80%</th>
                    <th className="py-2 px-3 text-right bg-emerald-50/40 dark:bg-emerald-950/15">70%</th>
                    <th className="py-2 px-3 text-right bg-sky-50/40 dark:bg-sky-950/15">60%</th>
                    <th className="py-2 px-3 text-right bg-amber-50/40 dark:bg-amber-950/15">50%</th>
                    <th className="py-2 px-3 text-right bg-orange-50/40 dark:bg-orange-950/15">40%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 dark:divide-white/[0.06] text-xs">
                  {visibleTiers.map((tier) => {
                    const matchedRows = allRows.filter((r) => matchesTargetTier(tier, r.division, r.subTeam));
                    const isSynced =
                      matchedRows.length > 0 &&
                      matchedRows.every((r) => r.salesTarget === tier.targetPerAdvisor);

                    const teamStyle = getTeamTextClass(tier.team);
                    return (
                      <tr
                        key={tier.id}
                        className="hover:bg-stone-50/80 dark:hover:bg-[#181D28]/50 transition-colors"
                      >
                        <td className="py-3 px-3">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${teamStyle.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${teamStyle.dot}`} />
                            <span>{tier.team}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-900 dark:text-white">
                          {tier.advisorType}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-medium text-stone-700 dark:text-slate-300">
                          ৳{tier.targetAmount.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-medium text-stone-600 dark:text-slate-400">
                          {tier.fteCount}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-stone-900 dark:text-white bg-emerald-50/20 dark:bg-emerald-950/10">
                          ৳{tier.targetPerAdvisor.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-stone-600 dark:text-slate-300 bg-emerald-50/20 dark:bg-emerald-950/10">
                          ৳{tier.pct80.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-stone-600 dark:text-slate-300 bg-emerald-50/20 dark:bg-emerald-950/10">
                          ৳{tier.pct70.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-sky-700 dark:text-sky-300 bg-sky-50/20 dark:bg-sky-950/10">
                          ৳{tier.pct60.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-amber-700 dark:text-amber-300 bg-amber-50/20 dark:bg-amber-950/10">
                          ৳{tier.pct50.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-orange-700 dark:text-orange-300 bg-orange-50/20 dark:bg-orange-950/10">
                          ৳{tier.pct40.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {matchedRows.length > 0 ? (
                            isSynced ? (
                              <span className="inline-flex items-center justify-end gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                <Check className="w-3 h-3" />
                                <span>{matchedRows.length} Synced</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleApplySingleTier(tier)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer bg-[var(--brand-soft-bg)] text-[var(--brand-primary)] border border-[var(--brand-soft-border)] hover:bg-[var(--brand-primary)] hover:text-white"
                                title={`Apply ৳${tier.targetPerAdvisor.toLocaleString()} to ${matchedRows.length} advisor(s)`}
                              >
                                <span>Apply ({matchedRows.length})</span>
                              </button>
                            )
                          ) : (
                            <span className="text-[11px] text-stone-400 dark:text-slate-500 font-mono">0 in team</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}

      {/* Main Team (Station vs Virtual) & Sub-Team Quota Breakdown */}
      {subTeamBreakdown.length > 0 && (
        <section className="main-card bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          {/* Main Team Pacing (Station vs Virtual) */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-tight">
                  Main Team Target Pacing (Station vs Virtual)
                </h3>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Click Station Team or Virtual Team to filter by main division
                </p>
              </div>
              {divisionFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setDivisionFilter('all');
                    setSubTeamFilter('all');
                  }}
                  className="text-xs font-semibold text-[var(--brand-primary)] hover:underline self-start sm:self-auto cursor-pointer"
                >
                  Show Both Teams
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mainTeamBreakdown.map((mt) => {
                const salesPct = mt.salesTarget > 0 ? (mt.achievedSales / mt.salesTarget) * 100 : 0;
                const callsPct = mt.callTarget > 0 ? (mt.achievedCalls / mt.callTarget) * 100 : 0;
                const isSelected = divisionFilter === mt.key;
                return (
                  <button
                    key={mt.key}
                    type="button"
                    onClick={() => {
                      setDivisionFilter(isSelected ? 'all' : mt.key);
                      setSubTeamFilter('all');
                    }}
                    className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--brand-soft-bg)] border-[var(--brand-primary)] ring-1 ring-[var(--brand-ring)] shadow-2xs'
                        : 'bg-[#FAF9F6] dark:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-stone-900 dark:text-white">{mt.label}</span>
                      <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-slate-400">
                        {mt.count} advisors
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="text-lg font-bold font-mono tabular-nums text-stone-900 dark:text-slate-100">
                        ৳{mt.achievedSales.toLocaleString()}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-slate-400">
                        / ৳{mt.salesTarget.toLocaleString()} ({salesPct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-200/80 dark:bg-white/[0.08] rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full rounded-full ${
                          salesPct >= 80 ? 'bg-emerald-500' : salesPct >= 40 ? 'bg-sky-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(mt.achievedSales > 0 ? 3 : 0, salesPct))}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs font-mono tabular-nums text-stone-500 dark:text-slate-400">
                      <span>Calls: {mt.achievedCalls.toLocaleString()} / {mt.callTarget.toLocaleString()}</span>
                      <span className="font-semibold text-stone-700 dark:text-slate-200">{callsPct.toFixed(0)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sub-Team Target Pacing */}
          <div className="pt-5 border-t border-stone-200/80 dark:border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white tracking-tight">
                  Sub-Team Target Pacing
                </h3>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Click any sub-team card to filter the advisor target table below
                </p>
              </div>
              {subTeamFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSubTeamFilter('all')}
                  className="text-xs font-semibold text-[var(--brand-primary)] hover:underline self-start sm:self-auto cursor-pointer"
                >
                  Reset Sub-Team Filter
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {subTeamBreakdown.map((st) => {
                const pct = st.target > 0 ? (st.achieved / st.target) * 100 : 0;
                const callPct = st.callTarget > 0 ? (st.achievedCalls / st.callTarget) * 100 : 0;
                const isSelected = subTeamFilter.toLowerCase() === st.name.toLowerCase();
                return (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => setSubTeamFilter(isSelected ? 'all' : st.name)}
                    className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--brand-soft-bg)] border-[var(--brand-primary)] ring-1 ring-[var(--brand-ring)] shadow-2xs'
                        : 'bg-[#FAF9F6] dark:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-stone-900 dark:text-white">{st.name}</span>
                      <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-slate-400">
                        {st.count} {st.count === 1 ? 'advisor' : 'advisors'}
                      </span>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="text-base font-bold font-mono tabular-nums text-stone-900 dark:text-slate-100">
                        ৳{st.achieved.toLocaleString()}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-slate-400">
                        / ৳{st.target.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-200/80 dark:bg-white/[0.08] rounded-full overflow-hidden mt-2.5">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 80 ? 'bg-emerald-500' : pct >= 40 ? 'bg-sky-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(st.achieved > 0 ? 3 : 0, pct))}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-stone-500 dark:text-slate-400">
                      <span>Sales Attainment</span>
                      <span className="font-mono tabular-nums font-semibold text-stone-700 dark:text-slate-200">{pct.toFixed(1)}%</span>
                    </div>
                    <div className="mt-1.5 pt-1.5 border-t border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between text-[11px] font-mono tabular-nums text-stone-500 dark:text-slate-400">
                      <span>Calls: {st.achievedCalls}/{st.callTarget}</span>
                      <span className="font-semibold text-stone-700 dark:text-slate-200">{callPct.toFixed(0)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
