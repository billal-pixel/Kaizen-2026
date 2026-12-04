import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StationedAdvisor, VirtualAdvisor, TaskItem, TimeLog } from '../types';
import { getNumericKpi, formatKpiDisplay } from '../utils/sheetParser';
import { 
  TrendingUp, 
  Award, 
  Users, 
  Layers, 
  ChevronRight, 
  Search, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Filter, 
  Calendar, 
  Eye, 
  CheckCircle2, 
  ExternalLink,
  Crown,
  Trophy,
  Activity,
  Sparkles,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { AdvisorKpiComparison } from './AdvisorKpiComparison';

interface ExecutiveCondensedTableProps {
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  tasks: TaskItem[];
  timeLogs: TimeLog[];
  stationedSales: number;
  virtualSales: number;
  totalSales: number;
  avgStationedKpi: number;
  avgVirtualKpi: number;
  overallTeamKpi: number;
  totalStationedReach: number;
  totalVirtualReach: number;
  totalReachCalls: number;
  onNavigateTab: (tab: 'stationed' | 'virtual' | 'tasks' | 'time' | 'call_records' | 'ai_report') => void;
  onSelectAdvisor: (advisor: any, type: 'stationed' | 'virtual') => void;
  getAdvisorGrade: (kpiVal: any, rawGrade?: string) => string;
}

type SortField = 'rank' | 'name' | 'team' | 'sales' | 'kpi' | 'grade' | 'reach' | 'quality';
type SortOrder = 'asc' | 'desc';

export const ExecutiveCondensedTable: React.FC<ExecutiveCondensedTableProps> = ({
  stationedAdvisors,
  virtualAdvisors,
  tasks,
  stationedSales,
  virtualSales,
  totalSales,
  avgStationedKpi,
  avgVirtualKpi,
  overallTeamKpi,
  totalStationedReach,
  totalVirtualReach,
  totalReachCalls,
  onNavigateTab,
  onSelectAdvisor,
  getAdvisorGrade,
}) => {
  // Table Filters and Sorting State
  const [searchTerm, setSearchTerm] = useState('');
  const [divisionFilter, setDivisionFilter] = useState<'all' | 'stationed' | 'virtual'>('all');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('sales');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [pageSize, setPageSize] = useState<number>(15);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Grade Counts for Rollup Table
  const stationedGradeCounts = useMemo(() => {
    const counts = { A: 0, B: 0, C: 0, D: 0, PIP: 0 };
    stationedAdvisors.forEach(a => {
      const g = getAdvisorGrade(a.totalKpiScore, a.kpiGrade);
      if (counts[g as keyof typeof counts] !== undefined) {
        counts[g as keyof typeof counts]++;
      }
    });
    return counts;
  }, [stationedAdvisors, getAdvisorGrade]);

  const virtualGradeCounts = useMemo(() => {
    const counts = { A: 0, B: 0, C: 0, D: 0, PIP: 0 };
    virtualAdvisors.forEach(a => {
      const g = getAdvisorGrade(a.overallKpi, typeof a.overallKpi === 'string' ? a.overallKpi : undefined);
      if (counts[g as keyof typeof counts] !== undefined) {
        counts[g as keyof typeof counts]++;
      }
    });
    return counts;
  }, [virtualAdvisors, getAdvisorGrade]);

  const combinedGradeCounts = useMemo(() => {
    return {
      A: stationedGradeCounts.A + virtualGradeCounts.A,
      B: stationedGradeCounts.B + virtualGradeCounts.B,
      C: stationedGradeCounts.C + virtualGradeCounts.C,
      D: stationedGradeCounts.D + virtualGradeCounts.D,
      PIP: stationedGradeCounts.PIP + virtualGradeCounts.PIP,
    };
  }, [stationedGradeCounts, virtualGradeCounts]);

  // Unified Advisor List for Master Table
  const unifiedAdvisors = useMemo(() => {
    const stationed = stationedAdvisors.map(a => ({
      id: a.id || `st-${a.advisorName}`,
      employeeId: a.employeeId || '',
      name: a.advisorName,
      subTeam: a.subTeam || '',
      designation: a.designation || a.advisorDesignation || 'Stationed Advisor',
      team: 'Stationed' as const,
      sales: a.finalSalesData || 0,
      kpiNum: getNumericKpi(a.totalKpiScore),
      kpiDisplay: formatKpiDisplay(a.totalKpiScore),
      grade: getAdvisorGrade(a.totalKpiScore, a.kpiGrade),
      reach: a.avgReach || 0,
      qualityScore: a.qaScore ? (parseFloat(String(a.qaScore)) || 83) : (a.avgExamMark || 0),
      qualityLabel: a.qaScore ? (String(a.qaScore).includes('%') ? `${a.qaScore} QA` : `${a.qaScore}% QA`) : `${a.avgExamMark}% Exam`,
      talkTime: a.avgTalktime || '-',
      incentive: a.totalIncentive || a.kpiAmount || 0,
      raw: a,
    }));

    const virtual = virtualAdvisors.map(a => ({
      id: a.id || `vt-${a.advisorName}`,
      employeeId: a.employeeId || '',
      name: a.advisorName,
      subTeam: a.subTeam || '',
      designation: a.designation || a.advisorDesignation || 'Virtual Advisor',
      team: 'Virtual' as const,
      sales: a.finalSales || 0,
      kpiNum: getNumericKpi(a.overallKpi),
      kpiDisplay: formatKpiDisplay(a.overallKpi),
      grade: getAdvisorGrade(a.overallKpi, typeof a.overallKpi === 'string' ? a.overallKpi : undefined),
      reach: a.reachCall || 0,
      qualityScore: a.qaScore ? (parseFloat(String(a.qaScore)) || 0) : (typeof a.exam === 'number' ? a.exam : typeof a.exam === 'string' ? parseFloat(a.exam) || 0 : a.ceCount || 0),
      qualityLabel: a.qaScore ? (String(a.qaScore).includes('%') ? `${a.qaScore} QA` : `${a.qaScore}% QA`) : (a.exam ? `${a.exam}% Exam` : `${a.ceCount} CE`),
      talkTime: a.talkTime || a.actualTalkTime || '-',
      incentive: a.finalIncentive || a.totalSalary || 0,
      raw: a,
    }));

    return [...stationed, ...virtual];
  }, [stationedAdvisors, virtualAdvisors, getAdvisorGrade]);

  // Filtered & Sorted Advisors
  const filteredAdvisors = useMemo(() => {
    let result = unifiedAdvisors;

    // Search filter
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      result = result.filter(a => 
        a.name.toLowerCase().includes(q) || 
        a.designation.toLowerCase().includes(q) ||
        (a.employeeId && a.employeeId.toLowerCase().includes(q)) ||
        (a.subTeam && a.subTeam.toLowerCase().includes(q))
      );
    }

    // Division filter
    if (divisionFilter === 'stationed') {
      result = result.filter(a => a.team === 'Stationed');
    } else if (divisionFilter === 'virtual') {
      result = result.filter(a => a.team === 'Virtual');
    }

    // Grade filter
    if (gradeFilter !== 'all') {
      result = result.filter(a => a.grade === gradeFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'sales') {
        comparison = a.sales - b.sales;
      } else if (sortField === 'kpi') {
        comparison = a.kpiNum - b.kpiNum;
      } else if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === 'team') {
        comparison = a.team.localeCompare(b.team);
      } else if (sortField === 'reach') {
        comparison = a.reach - b.reach;
      } else if (sortField === 'quality') {
        comparison = a.qualityScore - b.qualityScore;
      } else if (sortField === 'grade') {
        const gradeRank: Record<string, number> = { 'A': 5, 'B': 4, 'C': 3, 'D': 2, 'PIP': 1 };
        comparison = (gradeRank[a.grade] || 0) - (gradeRank[b.grade] || 0);
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [unifiedAdvisors, searchTerm, divisionFilter, gradeFilter, sortField, sortOrder]);

  // Paginated Advisors
  const paginatedAdvisors = useMemo(() => {
    if (pageSize === -1) return filteredAdvisors;
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAdvisors.slice(startIndex, startIndex + pageSize);
  }, [filteredAdvisors, currentPage, pageSize]);

  const totalPages = pageSize === -1 ? 1 : Math.ceil(filteredAdvisors.length / (pageSize || 1));

  // Toggle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. EXECUTIVE OPERATIONAL ROLLUP MATRIX */}
      <div id="executive-rollup-section" className="main-card bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl shadow-2xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-stone-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF9F6] dark:bg-[#181D28]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/20 text-sky-600 dark:text-sky-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-white tracking-tight">
                Executive Division Rollup Matrix
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Consolidated operational metrics &amp; revenue distribution across divisions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-stone-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              {stationedAdvisors.length + virtualAdvisors.length} Total Reps
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#181D28] text-stone-600 dark:text-slate-300 font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200/80 dark:border-white/[0.08]">
                <th className="py-3.5 px-4">Operational Unit</th>
                <th className="py-3.5 px-3 text-center">Headcount</th>
                <th className="py-3.5 px-4 text-right">Total Revenue</th>
                <th className="py-3.5 px-3 text-right">Rev Share</th>
                <th className="py-3.5 px-4 text-right">Avg Rev / Rep</th>
                <th className="py-3.5 px-3 text-center">Avg KPI</th>
                <th className="py-3.5 px-4 text-center">Grades (A · B · C · D · P)</th>
                <th className="py-3.5 px-3 text-right">Total Calls</th>
                <th className="py-3.5 px-3 text-right">Avg Calls</th>
                <th className="py-3.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 dark:divide-white/[0.06] font-medium">
              <tr className="hover:bg-stone-50/80 dark:hover:bg-[#181D28]/70 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                    <div>
                      <span className="font-semibold text-stone-900 dark:text-white text-xs sm:text-sm">Stationed Hub</span>
                      <p className="text-[11px] text-stone-500 dark:text-slate-400">On-site Advisor Center</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-3 text-center font-mono font-semibold text-stone-800 dark:text-slate-200 tabular-nums">
                  {stationedAdvisors.length}
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-semibold text-stone-900 dark:text-white tabular-nums">
                  ৳{stationedSales.toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {totalSales > 0 ? ((stationedSales / totalSales) * 100).toFixed(1) : '0.0'}%
                </td>
                <td className="py-3.5 px-4 text-right font-mono text-stone-700 dark:text-slate-300 tabular-nums">
                  ৳{Math.round(stationedSales / (stationedAdvisors.length || 1)).toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-center">
                  <span className={`font-mono font-semibold tabular-nums ${avgStationedKpi >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                    {avgStationedKpi.toFixed(1)}%
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center font-mono text-[11px] tabular-nums text-stone-600 dark:text-slate-300">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{stationedGradeCounts.A}A</span> ·{' '}
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{stationedGradeCounts.B}B</span> ·{' '}
                  <span className="text-purple-600 dark:text-purple-400 font-semibold">{stationedGradeCounts.C}C</span> ·{' '}
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">{stationedGradeCounts.D}D</span> ·{' '}
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">{stationedGradeCounts.PIP}P</span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-semibold text-stone-800 dark:text-slate-200 tabular-nums">
                  {totalStationedReach.toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono text-stone-500 dark:text-slate-400 tabular-nums">
                  {Math.round(totalStationedReach / (stationedAdvisors.length || 1))}
                </td>
                <td className="py-3.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('stationed')}
                    className="p-1.5 text-stone-500 hover:text-[var(--brand-primary)] hover:bg-stone-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                    title="Explore Stationed Hub"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>

              <tr className="hover:bg-stone-50/80 dark:hover:bg-[#181D28]/70 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    <div>
                      <span className="font-semibold text-stone-900 dark:text-white text-xs sm:text-sm">Virtual Hub</span>
                      <p className="text-[11px] text-stone-500 dark:text-slate-400">Remote Operations Center</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-3 text-center font-mono font-semibold text-stone-800 dark:text-slate-200 tabular-nums">
                  {virtualAdvisors.length}
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-semibold text-stone-900 dark:text-white tabular-nums">
                  ৳{virtualSales.toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                  {totalSales > 0 ? ((virtualSales / totalSales) * 100).toFixed(1) : '0.0'}%
                </td>
                <td className="py-3.5 px-4 text-right font-mono text-stone-700 dark:text-slate-300 tabular-nums">
                  ৳{Math.round(virtualSales / (virtualAdvisors.length || 1)).toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-center">
                  <span className={`font-mono font-semibold tabular-nums ${avgVirtualKpi >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {avgVirtualKpi.toFixed(1)}%
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center font-mono text-[11px] tabular-nums text-stone-600 dark:text-slate-300">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{virtualGradeCounts.A}A</span> ·{' '}
                  <span className="text-sky-600 dark:text-sky-400 font-semibold">{virtualGradeCounts.B}B</span> ·{' '}
                  <span className="text-purple-600 dark:text-purple-400 font-semibold">{virtualGradeCounts.C}C</span> ·{' '}
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">{virtualGradeCounts.D}D</span> ·{' '}
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">{virtualGradeCounts.PIP}P</span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-semibold text-stone-800 dark:text-slate-200 tabular-nums">
                  {totalVirtualReach.toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono text-stone-500 dark:text-slate-400 tabular-nums">
                  {Math.round(totalVirtualReach / (virtualAdvisors.length || 1))}
                </td>
                <td className="py-3.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('virtual')}
                    className="p-1.5 text-stone-500 hover:text-rose-500 hover:bg-stone-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                    title="Explore Virtual Hub"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>

              <tr className="bg-[#FAF9F6] dark:bg-[#181D28] font-semibold border-t border-stone-200 dark:border-white/[0.1]">
                <td className="py-3.5 px-4 text-stone-900 dark:text-white">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
                    <div>
                      <span className="text-xs sm:text-sm font-semibold">Team Kaizen Consolidated</span>
                      <p className="text-[11px] text-stone-500 dark:text-slate-400 font-normal">Combined Sales Fleet</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-3 text-center font-mono font-bold text-stone-900 dark:text-white tabular-nums">
                  {stationedAdvisors.length + virtualAdvisors.length}
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-bold text-stone-900 dark:text-white text-sm tabular-nums">
                  ৳{totalSales.toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  100.0%
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-semibold text-stone-900 dark:text-white tabular-nums">
                  ৳{Math.round(totalSales / ((stationedAdvisors.length + virtualAdvisors.length) || 1)).toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-center font-mono font-bold text-[var(--brand-primary)] tabular-nums">
                  {overallTeamKpi.toFixed(1)}%
                </td>
                <td className="py-3.5 px-4 text-center font-mono text-[11px] tabular-nums">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{combinedGradeCounts.A}A</span> ·{' '}
                  <span className="text-sky-600 dark:text-sky-400 font-semibold">{combinedGradeCounts.B}B</span> ·{' '}
                  <span className="text-purple-600 dark:text-purple-400 font-semibold">{combinedGradeCounts.C}C</span> ·{' '}
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">{combinedGradeCounts.D}D</span> ·{' '}
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">{combinedGradeCounts.PIP}P</span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono font-semibold text-stone-900 dark:text-white tabular-nums">
                  {totalReachCalls.toLocaleString('en-BD')}
                </td>
                <td className="py-3.5 px-3 text-right font-mono text-stone-700 dark:text-slate-300 tabular-nums">
                  {Math.round(totalReachCalls / ((stationedAdvisors.length + virtualAdvisors.length) || 1))}
                </td>
                <td className="py-3.5 px-3 text-center">
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Active</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. MASTER CONDENSED ALL-ADVISORS PERFORMANCE TABLE */}
      <div id="master-advisor-table-section" className="main-card bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl shadow-2xs overflow-hidden space-y-4 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200/80 dark:border-white/[0.08] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-semibold text-stone-900 dark:text-white tracking-tight">
                Advisor Performance Roster
              </h2>
              <span className="text-xs font-mono text-stone-500 dark:text-slate-400">
                · {filteredAdvisors.length} of {unifiedAdvisors.length}
              </span>
            </div>
            <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
              High-density master index with instant search, multi-column sort, and profile inspection
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                placeholder="Search advisor name..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200 dark:border-white/[0.1] rounded-xl text-stone-900 dark:text-slate-100 placeholder-stone-400 focus:outline-none focus:border-[var(--brand-primary)]"
              />
            </div>

            <div className="flex items-center gap-0.5 bg-stone-100 dark:bg-[#0F131B] p-1 rounded-xl border border-stone-200/80 dark:border-white/[0.08] text-xs">
              {(['all', 'stationed', 'virtual'] as const).map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => { setDivisionFilter(div); setCurrentPage(1); }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer capitalize ${
                    divisionFilter === div
                      ? 'bg-white dark:bg-[#1E2433] text-stone-900 dark:text-white shadow-xs'
                      : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  {div}
                </button>
              ))}
            </div>

            <select
              value={gradeFilter}
              onChange={(e) => { setGradeFilter(e.target.value); setCurrentPage(1); }}
              className="py-1.5 px-3 text-xs bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200 dark:border-white/[0.1] rounded-xl text-stone-800 dark:text-slate-200 font-medium focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer"
            >
              <option value="all">All Grades</option>
              <option value="A">Grade A (Exceeds)</option>
              <option value="B">Grade B (On Target)</option>
              <option value="C">Grade C (Warning)</option>
              <option value="D">Grade D (Low)</option>
              <option value="PIP">Grade PIP (Critical)</option>
            </select>

            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
              className="py-1.5 px-2.5 text-xs bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200 dark:border-white/[0.1] rounded-xl text-stone-800 dark:text-slate-200 font-medium focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer"
            >
              <option value={10}>10 rows</option>
              <option value={15}>15 rows</option>
              <option value={25}>25 rows</option>
              <option value={50}>50 rows</option>
              <option value={-1}>All ({filteredAdvisors.length})</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#181D28] text-stone-600 dark:text-slate-300 font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200/80 dark:border-white/[0.08]">
                <th className="py-3 px-3 text-center w-12 cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('sales')}>
                  <div className="flex items-center justify-center gap-1">
                    <span>#</span>
                    <ArrowUpDown className="w-3 h-3 opacity-60" />
                  </div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">
                    <span>Advisor Name</span>
                    {sortField === 'name' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-3 cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('team')}>
                  <div className="flex items-center gap-1">
                    <span>Division</span>
                    {sortField === 'team' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-4 text-right cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('sales')}>
                  <div className="flex items-center justify-end gap-1">
                    <span>Sales Revenue</span>
                    {sortField === 'sales' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-[var(--brand-primary)]" /> : <ArrowDown className="w-3 h-3 text-[var(--brand-primary)]" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-3 text-center cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('kpi')}>
                  <div className="flex items-center justify-center gap-1">
                    <span>KPI Score</span>
                    {sortField === 'kpi' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-3 text-center cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('grade')}>
                  <div className="flex items-center justify-center gap-1">
                    <span>Grade</span>
                    {sortField === 'grade' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-3 text-right cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('reach')}>
                  <div className="flex items-center justify-end gap-1">
                    <span>Reach Calls</span>
                    {sortField === 'reach' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-3 text-center cursor-pointer hover:text-stone-900 dark:hover:text-white" onClick={() => handleSort('quality')}>
                  <div className="flex items-center justify-center gap-1">
                    <span>Quality / Exam</span>
                    {sortField === 'quality' ? (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-60" />}
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Talk Time</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 dark:divide-white/[0.06] font-medium">
              {paginatedAdvisors.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-stone-500 dark:text-slate-400">
                    No advisors match the selected search and filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedAdvisors.map((adv, idx) => {
                  const globalRank = (currentPage - 1) * (pageSize === -1 ? 0 : pageSize) + idx + 1;
                  return (
                    <tr
                      key={adv.id}
                      onClick={() => onSelectAdvisor(adv.raw, adv.team.toLowerCase() as any)}
                      className="hover:bg-stone-50/90 dark:hover:bg-[#181D28]/70 cursor-pointer transition-colors group"
                    >
                      <td className="py-3 px-3 text-center">
                        <span className={`font-mono text-xs tabular-nums ${
                          globalRank === 1
                            ? 'text-amber-500 font-bold'
                            : globalRank <= 3
                            ? 'text-stone-800 dark:text-slate-200 font-semibold'
                            : 'text-stone-400 dark:text-slate-500'
                        }`}>
                          #{globalRank}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-stone-900 dark:text-white text-xs sm:text-sm group-hover:text-[var(--brand-primary)] transition-colors">
                            {adv.name}
                          </span>
                          <span className="text-[11px] text-stone-500 dark:text-slate-400 truncate max-w-[260px]">
                            {[adv.employeeId, adv.subTeam, adv.designation].filter(Boolean).join(' · ')}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          adv.team === 'Stationed' ? 'text-sky-600 dark:text-sky-400' : 'text-rose-600 dark:text-rose-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${adv.team === 'Stationed' ? 'bg-sky-500' : 'bg-rose-500'}`} />
                          {adv.team}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className="font-mono font-semibold text-stone-900 dark:text-white text-xs sm:text-sm tabular-nums">
                            ৳{adv.sales.toLocaleString('en-BD')}
                          </span>
                          <span className="text-[10px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                            {totalSales > 0 ? ((adv.sales / totalSales) * 100).toFixed(1) : 0}% share
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className="font-mono font-semibold text-xs text-stone-900 dark:text-white tabular-nums">
                          {adv.kpiDisplay}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className={`text-[11px] font-mono font-semibold ${
                          adv.grade === 'A'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : adv.grade === 'B'
                            ? 'text-sky-600 dark:text-sky-400'
                            : adv.grade === 'C'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}>
                          {adv.grade}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono font-medium text-stone-800 dark:text-slate-200 tabular-nums">
                        {adv.reach.toLocaleString('en-BD')}
                      </td>

                      <td className="py-3 px-3 text-center font-mono text-[11px] text-stone-600 dark:text-slate-300 tabular-nums">
                        {adv.qualityLabel}
                      </td>

                      <td className="py-3 px-3 text-center font-mono text-[11px] text-stone-500 dark:text-slate-400 tabular-nums">
                        {adv.talkTime}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectAdvisor(adv.raw, adv.team.toLowerCase() as any);
                          }}
                          className="text-stone-500 dark:text-slate-400 hover:text-[var(--brand-primary)] font-medium text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pageSize !== -1 && totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-stone-200/80 dark:border-white/[0.08] text-xs">
            <span className="text-stone-500 dark:text-slate-400 font-medium">
              Page <strong className="text-stone-800 dark:text-slate-200">{currentPage}</strong> of <strong className="text-stone-800 dark:text-slate-200">{totalPages}</strong> · {filteredAdvisors.length} entries
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-white/[0.1] text-stone-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-100 dark:hover:bg-white/[0.05] transition-colors font-medium cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-white/[0.1] text-stone-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-100 dark:hover:bg-white/[0.05] transition-colors font-medium cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Side-by-Side Advisor KPI Performance Score Comparison Feature */}
      <AdvisorKpiComparison
        stationedAdvisors={stationedAdvisors}
        virtualAdvisors={virtualAdvisors}
        onSelectAdvisor={onSelectAdvisor}
        getAdvisorGrade={getAdvisorGrade}
      />
    </div>
  );
};
