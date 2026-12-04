import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StationedAdvisor, VirtualAdvisor, TaskItem, TimeLog, CallRecord } from '../types';
import { formatKpiDisplay } from '../utils/sheetParser';
import { getKpiSlabStatus, getMonthlyTargetForAdvisor } from '../data/monthlyTargets';
import { AdvisorKpiSparkline } from './AdvisorKpiSparkline';
import { User, Award, PhoneCall, DollarSign, Clock, CheckSquare, X, Edit2, Copy, Check, Zap, Plus, Send, Target, Headphones, CheckCircle2 } from 'lucide-react';
import { KaizenLogo } from './KaizenLogo';

interface AdvisorDetailModalProps {
  advisor: StationedAdvisor | VirtualAdvisor | null;
  type: 'stationed' | 'virtual';
  stationedAdvisors?: StationedAdvisor[];
  virtualAdvisors?: VirtualAdvisor[];
  tasks: TaskItem[];
  timeLogs: TimeLog[];
  callRecords?: CallRecord[];
  onClose: () => void;
  onUpdate: (updated: any) => void;
  onAddTask?: (task: TaskItem) => void;
  onAddCallRecord?: (record: Omit<CallRecord, 'id'>) => void;
}

export const AdvisorDetailModal: React.FC<AdvisorDetailModalProps> = ({
  advisor,
  type,
  stationedAdvisors = [],
  virtualAdvisors = [],
  tasks,
  timeLogs,
  callRecords = [],
  onClose,
  onUpdate,
  onAddTask,
  onAddCallRecord,
}) => {
  const [copied, setCopied] = useState(false);
  const [quickActionToast, setQuickActionToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!advisor) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [advisor, onClose]);

  const isStationed = type === 'stationed';
  const stAdvisor = advisor as StationedAdvisor;
  const vtAdvisor = advisor as VirtualAdvisor;

  const advisorTasks = advisor ? tasks.filter((t) => t.assignedAdvisorId === advisor.id) : [];
  const advisorLogs = advisor ? timeLogs.filter((l) => l.advisorId === advisor.id) : [];
  const advisorCallRecords = advisor
    ? callRecords.filter(
        (c) => c.advisorId === advisor.id || c.advisorName.toLowerCase() === advisor.advisorName.toLowerCase()
      )
    : [];

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setQuickActionToast(msg);
    toastTimerRef.current = setTimeout(() => setQuickActionToast(null), 2500);
  };

  const handleQuickAssignCallingPush = () => {
    if (!onAddTask || !advisor) return;
    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: 'Target Calling Push (25 Calls)',
      description: 'Outbound sales follow-up push for active batch enrollments.',
      team: type,
      assignedAdvisorId: advisor.id,
      assignedAdvisorName: advisor.advisorName,
      priority: 'urgent',
      status: 'todo',
      category: 'Calling Push',
      dueDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddTask(newTask);
    showToast(`Assigned Calling Push to ${advisor.advisorName}`);
  };

  const handleQuickAssignCeAudit = () => {
    if (!onAddTask || !advisor) return;
    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: 'QA Quality Audit & Script Review',
      description: 'Conduct pitch script calibration and address objections.',
      team: type,
      assignedAdvisorId: advisor.id,
      assignedAdvisorName: advisor.advisorName,
      priority: 'high',
      status: 'todo',
      category: 'CE Audit',
      dueDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddTask(newTask);
    showToast(`Assigned QA Audit task to ${advisor.advisorName}`);
  };

  const handleQuickLogConversion = () => {
    if (!onAddCallRecord || !advisor) return;
    const newRecord: Omit<CallRecord, 'id'> = {
      advisorId: advisor.id,
      advisorName: advisor.advisorName,
      employeeId: advisor.employeeId || (isStationed ? 'ST-ADVISOR' : 'VT-ADVISOR'),
      team: type,
      customerName: 'HSC Candidate Lead',
      customerPhone: '+88017' + Math.floor(10000000 + Math.random() * 90000000),
      callType: 'Sales Closing',
      duration: '05:30',
      durationSeconds: 330,
      disposition: 'Converted',
      callDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      qualityScore: 92,
      notes: 'Course enrollment confirmed. Payment verified via BKash.',
      sheetSource: 'Performance Review Card',
    };
    onAddCallRecord(newRecord);
    showToast(`Logged Converted Call for ${advisor.advisorName}`);
  };

  const handleCopyBrief = async () => {
    if (!advisor) return;
    let brief = '';
    if (isStationed) {
      brief = `KAIZEN PERFORMANCE BRIEF - ${stAdvisor.advisorName} (${stAdvisor.employeeId || 'TE-ID'})
• Division: Stationed Team (${stAdvisor.subTeam || 'General'})
• Reach Calls: ${stAdvisor.avgReach} | Talktime: ${stAdvisor.avgTalktime}
• QA Score: ${typeof stAdvisor.qaScore === 'number' ? `${stAdvisor.qaScore}%` : (stAdvisor.qaScore || '83%')} | Exam: ${stAdvisor.avgExamMark}% | Briefing: ${stAdvisor.avgBriefingMark}%
• Sales Revenue: ৳${stAdvisor.finalSalesData.toLocaleString('en-BD')}
• Total KPI: ${formatKpiDisplay(stAdvisor.totalKpiScore)} | Grade: ${stAdvisor.kpiGrade}`;
    } else {
      brief = `KAIZEN PERFORMANCE BRIEF - ${vtAdvisor.advisorName} (${vtAdvisor.employeeId || 'TE-ID'})
• Division: Virtual Team (${vtAdvisor.subTeam || 'Virtual'})
• Reach Calls: ${vtAdvisor.reachCall} | Talktime: ${vtAdvisor.actualTalkTime}
• QA Score: ${vtAdvisor.qaScore !== undefined ? (typeof vtAdvisor.qaScore === 'number' ? `${vtAdvisor.qaScore}%` : vtAdvisor.qaScore) : (vtAdvisor.ceCount > 1 ? `${vtAdvisor.ceCount}%` : '—')} | Exam: ${vtAdvisor.exam}
• Sales Revenue: ৳${vtAdvisor.finalSales.toLocaleString('en-BD')}
• Overall KPI: ${formatKpiDisplay(vtAdvisor.overallKpi)} | Total Salary: ৳${vtAdvisor.totalSalary.toLocaleString('en-BD')}`;
    }

    try {
      await navigator.clipboard.writeText(brief);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {advisor && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${advisor.advisorName} performance details`}
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 12 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar my-4"
          >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] text-sky-700 dark:text-sky-300 font-bold flex items-center justify-center text-lg font-mono">
                {advisor.advisorName.slice(0, 2).toUpperCase()}
              </div>
              <div className="absolute -bottom-1 -right-1">
                <KaizenLogo size="sm" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-stone-900 dark:text-white tracking-tight">{advisor.advisorName}</h3>
                <span className="bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60 text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md font-mono">
                  {type}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span className="font-mono text-sky-700 dark:text-sky-400 font-semibold">{advisor.employeeId || 'TE-ID'}</span>
                <span className="text-stone-300 dark:text-slate-600">·</span>
                <span>{advisor.advisorDesignation || advisor.designation || (isStationed ? 'Trainee Advisor Station' : 'Trainee Advisor Virtual')}</span>
                {advisor.subTeam && (
                  <>
                    <span className="text-stone-300 dark:text-slate-600">·</span>
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                      {advisor.subTeam}
                    </span>
                  </>
                )}
                <span className="text-stone-300 dark:text-slate-600">·</span>
                <span>TL: {advisor.tlTeam || advisor.teamLead || 'Billal'}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close advisor details"
            className="text-stone-400 hover:text-stone-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-[#181D28] transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Monthly Target Achievement Progress */}
        {(() => {
          const rawSalesTarget = isStationed ? (stAdvisor.advisorSalesTarget ?? 0) : (vtAdvisor.advisorSalesTarget ?? 0);
          const salesTarget = rawSalesTarget > 0 ? rawSalesTarget : getMonthlyTargetForAdvisor(type, advisor.subTeam);
          const achievedSales = isStationed ? (stAdvisor.finalSalesData ?? 0) : (vtAdvisor.finalSales ?? 0);
          const salesGap = Math.max(0, salesTarget - achievedSales);
          const salesPct = salesTarget > 0 ? (achievedSales / salesTarget) * 100 : 0;
          const salesClamped = Math.min(100, Math.max(0, salesPct));
          const salesSlab = getKpiSlabStatus(achievedSales, salesTarget);

          const callTarget = isStationed ? (stAdvisor.advisorCallTarget ?? 80) : (vtAdvisor.advisorCallTarget ?? 100);
          const achievedCalls = isStationed ? (stAdvisor.avgReach ?? 0) : (vtAdvisor.reachCall ?? 0);
          const callsGap = Math.max(0, callTarget - achievedCalls);
          const callsPct = callTarget > 0 ? (achievedCalls / callTarget) * 100 : 0;
          const callsClamped = Math.min(100, Math.max(0, callsPct));

          const getBarColor = (pct: number) =>
            pct >= 80 ? 'bg-emerald-500' : pct >= 40 ? 'bg-sky-500' : pct > 0 ? 'bg-amber-500' : 'bg-rose-500';
          const getTextColor = (pct: number) =>
            pct >= 80
              ? 'text-emerald-600 dark:text-emerald-400'
              : pct >= 40
              ? 'text-sky-600 dark:text-sky-400'
              : pct > 0
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-rose-600 dark:text-rose-400';

          // Main Team (Station or Virtual) & Sub-Team target aggregation
          const divisionList = isStationed ? stationedAdvisors : virtualAdvisors;
          const mainTeamLabel = isStationed ? 'Station Team' : 'Virtual Team';
          const mainTeamSalesTarget = divisionList.reduce((acc, a) => acc + (a.advisorSalesTarget ?? 0), 0);
          const mainTeamSalesAchieved = divisionList.reduce(
            (acc, a) => acc + (isStationed ? ((a as StationedAdvisor).finalSalesData ?? 0) : ((a as VirtualAdvisor).finalSales ?? 0)),
            0
          );
          const mainTeamSalesPct = mainTeamSalesTarget > 0 ? (mainTeamSalesAchieved / mainTeamSalesTarget) * 100 : 0;
          const mainTeamCallTarget = divisionList.reduce(
            (acc, a) => acc + (a.advisorCallTarget ?? (isStationed ? 80 : 100)),
            0
          );
          const mainTeamCallAchieved = divisionList.reduce(
            (acc, a) => acc + (isStationed ? ((a as StationedAdvisor).avgReach ?? 0) : ((a as VirtualAdvisor).reachCall ?? 0)),
            0
          );
          const mainTeamCallPct = mainTeamCallTarget > 0 ? (mainTeamCallAchieved / mainTeamCallTarget) * 100 : 0;

          const subTeamName = advisor.subTeam || (isStationed ? 'General' : 'Virtual');
          const subTeamList = divisionList.filter(
            (a) => (a.subTeam || (isStationed ? 'General' : 'Virtual')).toLowerCase() === subTeamName.toLowerCase()
          );
          const subTeamSalesTarget = subTeamList.reduce((acc, a) => acc + (a.advisorSalesTarget ?? 0), 0);
          const subTeamSalesAchieved = subTeamList.reduce(
            (acc, a) => acc + (isStationed ? ((a as StationedAdvisor).finalSalesData ?? 0) : ((a as VirtualAdvisor).finalSales ?? 0)),
            0
          );
          const subTeamSalesPct = subTeamSalesTarget > 0 ? (subTeamSalesAchieved / subTeamSalesTarget) * 100 : 0;
          const subTeamCallTarget = subTeamList.reduce(
            (acc, a) => acc + (a.advisorCallTarget ?? (isStationed ? 80 : 100)),
            0
          );
          const subTeamCallAchieved = subTeamList.reduce(
            (acc, a) => acc + (isStationed ? ((a as StationedAdvisor).avgReach ?? 0) : ((a as VirtualAdvisor).reachCall ?? 0)),
            0
          );
          const subTeamCallPct = subTeamCallTarget > 0 ? (subTeamCallAchieved / subTeamCallTarget) * 100 : 0;

          return (
            <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-slate-200">
                    Monthly Target Progress
                  </h4>
                </div>
                <span className="text-[11px] font-mono font-semibold text-stone-500 dark:text-slate-400">
                  {salesTarget > 0 ? `${salesPct.toFixed(1)}% Sales Achieved` : 'No Sales Quota Set'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Sales Volume Progress */}
                <div className="bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-stone-500 dark:text-slate-400">Sales Volume</span>
                    <div className="flex items-center gap-1.5">
                      {salesTarget > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-[#181D28] text-[10px] font-semibold text-stone-600 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.06]">
                          {salesSlab.marksLabel}
                        </span>
                      )}
                      <span className={`font-mono font-bold ${getTextColor(salesPct)}`}>
                        {salesTarget > 0 ? `${salesPct.toFixed(1)}%` : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between font-mono tabular-nums">
                    <span className="text-sm font-bold text-stone-900 dark:text-white">
                      ৳{achievedSales.toLocaleString('en-BD')}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-slate-400">
                      of ৳{salesTarget.toLocaleString('en-BD')}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getBarColor(salesPct)}`}
                      style={{ width: `${salesClamped}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                    {salesTarget > 0
                      ? salesSlab.nextMilestoneLabel
                        ? `৳${salesSlab.amountNeededForNext.toLocaleString('en-BD')} more for ${salesSlab.nextMilestoneLabel}`
                        : salesGap === 0
                        ? 'Target achieved!'
                        : `৳${salesGap.toLocaleString('en-BD')} remaining to goal`
                      : 'Target not assigned'}
                  </div>
                </div>

                {/* Call Reach Progress */}
                <div className="bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-500 dark:text-slate-400">Call Reach</span>
                    <span className={`font-mono font-bold ${getTextColor(callsPct)}`}>
                      {callTarget > 0 ? `${callsPct.toFixed(0)}%` : '—'}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between font-mono tabular-nums">
                    <span className="text-sm font-bold text-stone-900 dark:text-white">
                      {achievedCalls} calls
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-slate-400">
                      of {callTarget} target
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getBarColor(callsPct)}`}
                      style={{ width: `${callsClamped}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                    {callTarget > 0
                      ? callsGap === 0
                        ? 'Call target achieved!'
                        : `${callsGap} calls remaining to goal`
                      : 'Call target not assigned'}
                  </div>
                </div>
              </div>

              {/* Main Team (Station / Virtual) & Sub-Team Target Progress */}
              {divisionList.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  {/* Main Team Progress */}
                  <div className="bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-500 dark:text-slate-400">
                        Main Team · {mainTeamLabel}
                      </span>
                      <span className={`font-mono font-bold ${getTextColor(mainTeamSalesPct)}`}>
                        {mainTeamSalesTarget > 0 ? `${mainTeamSalesPct.toFixed(1)}%` : '—'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between font-mono tabular-nums">
                      <span className="text-xs font-bold text-stone-900 dark:text-white">
                        ৳{mainTeamSalesAchieved.toLocaleString('en-BD')}
                      </span>
                      <span className="text-[11px] text-stone-500 dark:text-slate-400">
                        of ৳{mainTeamSalesTarget.toLocaleString('en-BD')}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${getBarColor(mainTeamSalesPct)}`}
                        style={{ width: `${Math.min(100, Math.max(0, mainTeamSalesPct))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>Calls: {mainTeamCallAchieved}/{mainTeamCallTarget}</span>
                      <span className={`font-bold ${getTextColor(mainTeamCallPct)}`}>
                        {mainTeamCallTarget > 0 ? `${mainTeamCallPct.toFixed(0)}%` : '—'}
                      </span>
                    </div>
                  </div>

                  {/* Sub-Team Progress */}
                  <div className="bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-500 dark:text-slate-400">
                        Sub-Team · {subTeamName}
                      </span>
                      <span className={`font-mono font-bold ${getTextColor(subTeamSalesPct)}`}>
                        {subTeamSalesTarget > 0 ? `${subTeamSalesPct.toFixed(1)}%` : '—'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between font-mono tabular-nums">
                      <span className="text-xs font-bold text-stone-900 dark:text-white">
                        ৳{subTeamSalesAchieved.toLocaleString('en-BD')}
                      </span>
                      <span className="text-[11px] text-stone-500 dark:text-slate-400">
                        of ৳{subTeamSalesTarget.toLocaleString('en-BD')}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${getBarColor(subTeamSalesPct)}`}
                        style={{ width: `${Math.min(100, Math.max(0, subTeamSalesPct))}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>Calls: {subTeamCallAchieved}/{subTeamCallTarget}</span>
                      <span className={`font-bold ${getTextColor(subTeamCallPct)}`}>
                        {subTeamCallTarget > 0 ? `${subTeamCallPct.toFixed(0)}%` : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* 30-Day Weekly KPI Performance Trend Sparkline */}
        <div>
          <AdvisorKpiSparkline
            advisorId={advisor.id || advisor.advisorName}
            kpiScore={isStationed ? stAdvisor.totalKpiScore : vtAdvisor.overallKpi}
            grade={isStationed ? stAdvisor.kpiGrade : undefined}
            sales={isStationed ? stAdvisor.finalSalesData : vtAdvisor.finalSales}
            examMark={isStationed ? stAdvisor.avgExamMark : vtAdvisor.exam}
            teamType={type}
          />
        </div>

        {/* Core Metrics Grid */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-3">Operational Metrics (12 Fields)</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 text-xs tabular-nums">
            {isStationed ? (
              <>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Avg Reach</span>
                  <p className="text-sm font-bold text-sky-600 dark:text-sky-400">{stAdvisor.avgReach}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Avg Talktime</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{stAdvisor.avgTalktime}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">QA Score</span>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {typeof stAdvisor.qaScore === 'number' ? `${stAdvisor.qaScore}%` : (stAdvisor.qaScore || '83%')}
                  </p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Avg Exam Mark</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">{stAdvisor.avgExamMark}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Avg Briefing Mark</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">{stAdvisor.avgBriefingMark}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Final Sales Data</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">৳{stAdvisor.finalSalesData.toLocaleString('en-BD')}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Total KPI Score</span>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatKpiDisplay(stAdvisor.totalKpiScore)}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">KPI Grade</span>
                  <p className="text-sm font-bold text-sky-600 dark:text-sky-400">{stAdvisor.kpiGrade}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">AVG Break</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{stAdvisor.avgBreak}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">AVG MGT</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{stAdvisor.avgMgt}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">AVG Meeting</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{stAdvisor.avgMeeting}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Sub-Team Tier</span>
                  <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{stAdvisor.subTeam || 'General'}</p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Total Reach</span>
                  <p className="text-sm font-bold text-sky-600 dark:text-sky-400">{vtAdvisor.reachCall}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Talk Time</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{vtAdvisor.talkTime}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Meeting</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{vtAdvisor.meeting}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Actual Talk Time</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100 font-mono">{vtAdvisor.actualTalkTime}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">QA Score</span>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {vtAdvisor.qaScore !== undefined
                      ? (typeof vtAdvisor.qaScore === 'number' ? `${vtAdvisor.qaScore}%` : vtAdvisor.qaScore)
                      : (vtAdvisor.ceCount > 1 ? `${vtAdvisor.ceCount}%` : '—')}
                  </p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Final Sales</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">৳{vtAdvisor.finalSales.toLocaleString('en-BD')}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Overall KPI</span>
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatKpiDisplay(vtAdvisor.overallKpi)}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Exam</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">{vtAdvisor.exam}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">TT Amount</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">৳{vtAdvisor.ttAmount.toLocaleString('en-BD')}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Final Incentive</span>
                  <p className="text-sm font-bold text-sky-600 dark:text-sky-400">৳{vtAdvisor.finalIncentive.toLocaleString('en-BD')}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Total Salary</span>
                  <p className="text-sm font-bold text-stone-900 dark:text-slate-100">৳{vtAdvisor.totalSalary.toLocaleString('en-BD')}</p>
                </div>
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3">
                  <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase font-semibold">Sub-Team Tier</span>
                  <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{vtAdvisor.subTeam || 'Virtual'}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 1-Click Review Quick Actions */}
        <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-slate-200 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              1-Click Review Quick Actions
            </span>
            {quickActionToast && (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                {quickActionToast}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleQuickAssignCallingPush}
              className="flex items-center gap-2.5 bg-white hover:bg-stone-50 dark:bg-[#0F131B] dark:hover:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] hover:border-sky-300 dark:hover:border-sky-500/40 px-3.5 py-2.5 rounded-xl text-left transition-colors group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200/80 dark:border-sky-800/60 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-stone-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 block truncate">Assign 25-Call Push</span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400">Calling Target</span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleQuickAssignCeAudit}
              className="flex items-center gap-2.5 bg-white hover:bg-stone-50 dark:bg-[#0F131B] dark:hover:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] hover:border-amber-300 dark:hover:border-amber-500/40 px-3.5 py-2.5 rounded-xl text-left transition-colors group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center shrink-0">
                <Headphones className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-stone-900 dark:text-slate-100 group-hover:text-amber-700 dark:group-hover:text-amber-300 block truncate">Assign CE Audit</span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400">Quality Calibration</span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleQuickLogConversion}
              className="flex items-center gap-2.5 bg-white hover:bg-stone-50 dark:bg-[#0F131B] dark:hover:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] hover:border-emerald-300 dark:hover:border-emerald-500/40 px-3.5 py-2.5 rounded-xl text-left transition-colors group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-stone-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 block truncate">Log Converted Call</span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400">+Course Closing</span>
              </div>
            </button>
          </div>
        </div>

        {/* Assigned Tasks Section */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400 flex items-center gap-2">
            <CheckSquare className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Assigned Tasks ({advisorTasks.length})</span>
          </h4>
          {advisorTasks.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400 italic bg-[#FAF9F6] dark:bg-[#181D28] p-3 rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
              No tasks currently assigned to this advisor.
            </p>
          ) : (
            <div className="space-y-2">
              {advisorTasks.map((t) => (
                <div key={t.id} className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-3 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-stone-900 dark:text-slate-100">{t.title}</span>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">{t.category} · Due: {t.dueDate}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                    t.status === 'completed' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60' : 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60'
                  }`}>
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Advisor Call Records Section */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <PhoneCall className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Call Records ({advisorCallRecords.length})</span>
            </span>
            {advisorCallRecords.length > 0 && (
              <span className="text-[10px] text-sky-600 dark:text-sky-400 font-mono font-bold">
                {isStationed ? 'Avg Reach' : 'Total Reach'}: {isStationed ? stAdvisor.avgReach : vtAdvisor.reachCall} calls
              </span>
            )}
          </h4>
          {advisorCallRecords.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400 italic bg-[#FAF9F6] dark:bg-[#181D28] p-3 rounded-xl border border-stone-200/80 dark:border-white/[0.08] flex items-center justify-between">
              <span>No individual call recordings logged yet for this advisor.</span>
              <span className="text-[10px] text-stone-500 dark:text-slate-400 font-mono">Total Reach Calls: {isStationed ? stAdvisor.avgReach : vtAdvisor.reachCall}</span>
            </p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {advisorCallRecords.map((rec) => (
                <div key={rec.id} className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-3 rounded-xl flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 dark:text-slate-100">{rec.customerName}</span>
                      <span className="text-[10px] font-mono text-sky-600 dark:text-sky-400">{rec.customerPhone}</span>
                    </div>
                    <p className="text-[10px] text-stone-500 dark:text-slate-400">{rec.callType} · {rec.notes}</p>
                  </div>
                  <div className="text-right space-y-0.5 shrink-0">
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400 block">{rec.duration}</span>
                    <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-white dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-stone-800 dark:text-slate-200">
                      {rec.disposition}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Time Tracking Activity History */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>Time Logs ({advisorLogs.length})</span>
          </h4>
          {advisorLogs.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400 italic bg-[#FAF9F6] dark:bg-[#181D28] p-3 rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
              No time logs recorded for this advisor.
            </p>
          ) : (
            <div className="space-y-2">
              {advisorLogs.map((l) => (
                <div key={l.id} className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] p-3 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-stone-900 dark:text-slate-100 uppercase text-[10px] bg-white dark:bg-[#0F131B] px-2 py-0.5 rounded border border-stone-200/80 dark:border-white/[0.08] mr-2">
                      {l.type}
                    </span>
                    <span className="text-stone-600 dark:text-slate-400">{l.notes}</span>
                  </div>
                  <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                    {Math.floor(l.durationSeconds / 60)} mins
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-stone-200/80 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={handleCopyBrief}
            className="bg-[#FAF9F6] hover:bg-stone-100 dark:bg-[#181D28] dark:hover:bg-white/[0.06] text-sky-700 dark:text-sky-300 border border-stone-200/80 dark:border-white/[0.08] font-semibold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
            <span>{copied ? 'Brief Copied!' : 'Copy Performance Brief'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="bg-stone-100 hover:bg-stone-200 dark:bg-[#181D28] dark:hover:bg-white/[0.08] text-stone-900 dark:text-slate-100 font-semibold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer border border-stone-200/80 dark:border-white/[0.08]"
          >
            Close Card
          </button>
        </div>
      </motion.div>
    </motion.div>
  )}
    </AnimatePresence>
  );
};
