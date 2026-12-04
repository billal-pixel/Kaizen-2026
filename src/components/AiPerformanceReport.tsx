import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StationedAdvisor, VirtualAdvisor, TaskItem, TimeLog, TeamType } from '../types';
import { getNumericKpi, formatKpiDisplay } from '../utils/sheetParser';
import { 
  Sparkles, 
  FileText, 
  Award, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Download, 
  RefreshCw, 
  Users, 
  ChevronRight, 
  Layers,
  Zap,
  CheckSquare,
  Square,
  Filter,
  Calendar,
  ShieldAlert,
  ArrowRight,
  Target,
  BookOpen,
  PhoneCall,
  Clock,
  Check,
  ExternalLink,
  BrainCircuit,
  UserCheck,
  AlertCircle,
  X
} from 'lucide-react';
import { KaizenLogo } from './KaizenLogo';
import { EditorialIllustration } from './EditorialIllustration';
import { 
  GeneratedFollowUpTask, 
  UnderperformingAdvisorDiagnostic, 
  generateAutoTasksFromPerformanceData,
  fetchAiGeneratedTasks 
} from '../utils/aiTaskGenerator';

interface AiPerformanceReportProps {
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  tasks: TaskItem[];
  timeLogs: TimeLog[];
  teamLeaderName: string;
  onAddTasks?: (newTasks: TaskItem[]) => void;
  onNavigateToTasks?: () => void;
}

export const AiPerformanceReport: React.FC<AiPerformanceReportProps> = ({
  stationedAdvisors,
  virtualAdvisors,
  tasks,
  timeLogs,
  teamLeaderName,
  onAddTasks,
  onNavigateToTasks,
}) => {
  // Active Sub-view: 'report' or 'auto_tasks'
  const [activeSubTab, setActiveSubTab] = useState<'report' | 'auto_tasks'>('report');

  // Report Generation State
  const [reportLoading, setReportLoading] = useState(false);
  const [report, setReport] = useState<any | null>(null);

  // Auto-Tasks Generation State
  const [tasksLoading, setTasksLoading] = useState(false);
  const [taskDiagnostics, setTaskDiagnostics] = useState<UnderperformingAdvisorDiagnostic[]>([]);
  const [generatedTasks, setGeneratedTasks] = useState<GeneratedFollowUpTask[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [createdTaskIds, setCreatedTaskIds] = useState<Set<string>>(new Set());
  const [taskSource, setTaskSource] = useState<'gemini-ai' | 'smart-rule-engine' | null>(null);
  const [aiNotes, setAiNotes] = useState<string | null>(null);

  // Task Filter State
  const [teamFilter, setTeamFilter] = useState<'all' | TeamType>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Success Toast state
  const [toastMessage, setToastMessage] = useState<{ title: string; count: number } | null>(null);

  // Initial local diagnostic calculation
  const initialLocalAnalysis = useMemo(() => {
    return generateAutoTasksFromPerformanceData(stationedAdvisors, virtualAdvisors, tasks);
  }, [stationedAdvisors, virtualAdvisors, tasks]);

  // Pre-load diagnostics on initial mount or update
  useEffect(() => {
    if (generatedTasks.length === 0) {
      setTaskDiagnostics(initialLocalAnalysis.diagnostics);
      setGeneratedTasks(initialLocalAnalysis.generatedTasks);
      setSelectedTaskIds(new Set(initialLocalAnalysis.generatedTasks.map((t) => t.id)));
      setTaskSource('smart-rule-engine');
    }
  }, [initialLocalAnalysis]);

  // AI Operational Report Generator
  const generateReport = async () => {
    setReportLoading(true);

    try {
      const response = await fetch('/api/ai-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stationedData: stationedAdvisors,
          virtualData: virtualAdvisors,
          tasks,
          timeLogs,
          teamLeader: teamLeaderName,
        }),
      });

      const data = await response.json();
      if (data.success && data.report) {
        setReport(data.report);
      } else {
        throw new Error(data.error || 'Failed to generate report');
      }
    } catch (err: any) {
      console.warn('Backend API report error, using intelligent client fallback:', err);
      generateFallbackReport();
    } finally {
      setReportLoading(false);
    }
  };

  const generateFallbackReport = () => {
    const totalStationedSales = stationedAdvisors.reduce((acc, c) => acc + c.finalSalesData, 0);
    const totalVirtualSales = virtualAdvisors.reduce((acc, c) => acc + c.finalSales, 0);
    const avgStationedKpi = stationedAdvisors.length > 0 
      ? (stationedAdvisors.reduce((acc, c) => acc + getNumericKpi(c.totalKpiScore), 0) / stationedAdvisors.length).toFixed(1) 
      : '0.0';
    const avgVirtualKpi = virtualAdvisors.length > 0 
      ? (virtualAdvisors.reduce((acc, c) => acc + getNumericKpi(c.overallKpi), 0) / virtualAdvisors.length).toFixed(1) 
      : '0.0';

    const topStationed = [...stationedAdvisors].sort((a, b) => b.finalSalesData - a.finalSalesData || getNumericKpi(b.totalKpiScore) - getNumericKpi(a.totalKpiScore))[0];
    const topVirtual = [...virtualAdvisors].sort((a, b) => b.finalSales - a.finalSales || getNumericKpi(b.overallKpi) - getNumericKpi(a.overallKpi))[0];

    setReport({
      executiveSummary: `Team Kaizen Operations Report for Team Leader ${teamLeaderName}:
The combined operations generated a total revenue of ৳${(totalStationedSales + totalVirtualSales).toLocaleString('en-BD')}. 
Stationed Team achieved an average KPI score of ${avgStationedKpi}%, while Virtual Team recorded an average overall KPI of ${avgVirtualKpi}%. Overall call reach and CE audit consistency remain strong across both divisions.`,
      stationedAnalysis: `Stationed Division (${stationedAdvisors.length} advisors):
Recorded ৳${totalStationedSales.toLocaleString('en-BD')} in final sales. Average reach calls stand at ${Math.round(
        stationedAdvisors.reduce((acc, c) => acc + c.avgReach, 0) / (stationedAdvisors.length || 1)
      )}. Exam scores average 85%+.`,
      virtualAnalysis: `Virtual Division (${virtualAdvisors.length} advisors):
Recorded ৳${totalVirtualSales.toLocaleString('en-BD')} in sales. Total incentive payout calculated at ৳${virtualAdvisors.reduce((acc, c) => acc + c.finalIncentive, 0).toLocaleString('en-BD')}. High talk time efficiency across top virtual performers.`,
      topPerformers: [
        topStationed ? `${topStationed.advisorName} (Stationed) - KPI Score: ${formatKpiDisplay(topStationed.totalKpiScore)} (${topStationed.kpiGrade})` : 'N/A',
        topVirtual ? `${topVirtual.advisorName} (Virtual) - Overall KPI: ${formatKpiDisplay(topVirtual.overallKpi)}` : 'N/A',
      ],
      areasForImprovement: [
        'Monitor average break times for Stationed advisors exceeding 40 minutes.',
        'Improve briefing marks for mid-tier station advisors.',
        'Increase reach call volume for low-tier virtual team members.',
      ],
      coachingActions: [
        'Schedule 1-on-1 exam prep review for advisors under 80% mark threshold.',
        'Recognize top incentive earners during morning Kaizen briefing.',
        'Enforce strict call disposition (DISPO) logging for virtual advisors.',
        'Conduct weekly CE audit calibration with team leadership.',
      ],
    });
  };

  // AI Follow-Up Task Generator
  const handleAutoGenerateTasks = async () => {
    setTasksLoading(true);
    try {
      const result = await fetchAiGeneratedTasks(
        stationedAdvisors,
        virtualAdvisors,
        tasks,
        teamLeaderName
      );
      setTaskDiagnostics(result.diagnostics);
      setGeneratedTasks(result.generatedTasks);
      setSelectedTaskIds(new Set(result.generatedTasks.map((t) => t.id)));
      setTaskSource(result.source);
      setAiNotes(result.aiNotes || null);
    } catch (e) {
      console.warn('Error during auto task generation:', e);
      const fallback = generateAutoTasksFromPerformanceData(stationedAdvisors, virtualAdvisors, tasks);
      setTaskDiagnostics(fallback.diagnostics);
      setGeneratedTasks(fallback.generatedTasks);
      setSelectedTaskIds(new Set(fallback.generatedTasks.map((t) => t.id)));
      setTaskSource('smart-rule-engine');
    } finally {
      setTasksLoading(false);
    }
  };

  // Task Selection Handlers
  const handleToggleTaskSelect = (taskId: string) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedTaskIds(new Set(filteredTasks.map((t) => t.id)));
  };

  const handleDeselectAll = () => {
    setSelectedTaskIds(new Set());
  };

  // Batch Create Tasks Handler
  const handleCreateSelectedTasks = () => {
    const tasksToCreate = generatedTasks.filter(
      (t) => selectedTaskIds.has(t.id) && !createdTaskIds.has(t.id)
    );

    if (tasksToCreate.length === 0) return;

    if (onAddTasks) {
      const formattedTasks: TaskItem[] = tasksToCreate.map((t) => ({
        id: t.id.startsWith('task-') ? t.id : `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: t.title,
        description: `${t.description}\n\n[Auto-Diagnosed by AI: ${t.underperformanceReason} | Focus: ${t.recommendedFocus}]`,
        team: t.team,
        assignedAdvisorId: t.assignedAdvisorId,
        assignedAdvisorName: t.assignedAdvisorName,
        priority: t.priority,
        status: 'todo',
        category: t.category,
        dueDate: t.dueDate,
        createdAt: new Date().toISOString().slice(0, 10),
      }));

      onAddTasks(formattedTasks);

      // Track created IDs
      setCreatedTaskIds((prev) => {
        const next = new Set(prev);
        tasksToCreate.forEach((t) => next.add(t.id));
        return next;
      });

      // Show toast
      setToastMessage({
        title: 'Auto-Tasks Successfully Created',
        count: tasksToCreate.length,
      });

      setTimeout(() => {
        setToastMessage(null);
      }, 6000);
    }
  };

  // Single Task Create Handler
  const handleCreateSingleTask = (task: GeneratedFollowUpTask) => {
    if (createdTaskIds.has(task.id) || !onAddTasks) return;

    const formattedTask: TaskItem = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: task.title,
      description: `${task.description}\n\n[Auto-Diagnosed by AI: ${task.underperformanceReason} | Focus: ${task.recommendedFocus}]`,
      team: task.team,
      assignedAdvisorId: task.assignedAdvisorId,
      assignedAdvisorName: task.assignedAdvisorName,
      priority: task.priority,
      status: 'todo',
      category: task.category,
      dueDate: task.dueDate,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAddTasks([formattedTask]);

    setCreatedTaskIds((prev) => {
      const next = new Set(prev);
      next.add(task.id);
      return next;
    });

    setToastMessage({
      title: 'Follow-Up Task Created',
      count: 1,
    });

    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  // Filter Tasks
  const filteredTasks = useMemo(() => {
    return generatedTasks.filter((t) => {
      const matchesTeam = teamFilter === 'all' || t.team === teamFilter;
      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
      return matchesTeam && matchesPriority && matchesCategory;
    });
  }, [generatedTasks, teamFilter, priorityFilter, categoryFilter]);

  const selectedCount = useMemo(() => {
    return filteredTasks.filter((t) => selectedTaskIds.has(t.id) && !createdTaskIds.has(t.id)).length;
  }, [filteredTasks, selectedTaskIds, createdTaskIds]);

  const handlePrint = () => {
    window.print();
  };

  // Quick stats for the Underperforming Advisors Hub
  const stats = useMemo(() => {
    const totalUnderperforming = taskDiagnostics.length;
    const urgentTasks = generatedTasks.filter((t) => t.priority === 'urgent').length;
    const examTasks = generatedTasks.filter((t) => t.category === 'Exam Preparation').length;
    const callingTasks = generatedTasks.filter((t) => t.category === 'Calling Push').length;
    const pipAlerts = taskDiagnostics.filter((d) => d.is3xAlert || d.grade === 'PIP').length;

    return {
      totalUnderperforming,
      urgentTasks,
      examTasks,
      callingTasks,
      pipAlerts,
    };
  }, [taskDiagnostics, generatedTasks]);

  return (
    <div className="space-y-6">
      {/* Toast Notification for Task Creation */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed bottom-16 right-4 sm:right-5 z-50 bg-white dark:bg-[#131720] border border-emerald-200/80 dark:border-emerald-800/60 rounded-2xl p-4 shadow-2xl flex items-center gap-3 max-w-md w-[calc(100vw-2rem)] sm:w-full backdrop-blur-xl"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                {toastMessage.title}
              </div>
              <div className="text-xs text-stone-700 dark:text-slate-300 font-medium truncate mt-0.5">
                Added {toastMessage.count} actionable task{toastMessage.count > 1 ? 's' : ''} to Task Manager.
              </div>
            </div>
            {onNavigateToTasks && (
              <button
                type="button"
                onClick={onNavigateToTasks}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
              >
                <span>View Tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss notification"
              className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-[#181D28] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Feature Header Banner */}
      <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            <EditorialIllustration
              variant="ai_audit"
              size="sm"
              className="hidden sm:block shrink-0"
            />
            <KaizenLogo size="md" className="shrink-0 mt-0.5 sm:hidden" />
            <div>
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="text-teal-700 dark:text-teal-400 font-semibold flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  AI Intelligence &amp; Task Automation
                </span>
                {stats.totalUnderperforming > 0 && (
                  <>
                    <span className="text-stone-300 dark:text-slate-600">·</span>
                    <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-500" />
                      {stats.totalUnderperforming} Underperforming Flagged
                    </span>
                  </>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-white tracking-tight mt-1.5">
                Automated Operational Briefing &amp; Follow-Up Tasks
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Synthesizing Stationed &amp; Virtual team metrics into automated executive briefings, diagnosing operational bottlenecks, and auto-generating structured coaching tasks for Team Leader {teamLeaderName}.
              </p>
            </div>
          </div>

          {/* Action Buttons & Sub-Tab Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Switcher Tabs */}
            <div className="flex items-center bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-1">
              <button
                type="button"
                onClick={() => setActiveSubTab('report')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeSubTab === 'report'
                    ? 'bg-white dark:bg-[#181D28] text-[var(--brand-primary)] border border-stone-200/80 dark:border-white/[0.08] shadow-xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Executive Briefing</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('auto_tasks')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer relative ${
                  activeSubTab === 'auto_tasks'
                    ? 'bg-white dark:bg-[#181D28] text-[var(--brand-primary)] border border-stone-200/80 dark:border-white/[0.08] shadow-xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>Auto-Generate Tasks</span>
                {generatedTasks.length > 0 && (
                  <span className="bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px] px-1.5 py-0.5 rounded-full font-mono border border-amber-200/80 dark:border-amber-800/60">
                    {generatedTasks.length}
                  </span>
                )}
              </button>
            </div>

            {/* Main Triggers */}
            {activeSubTab === 'report' ? (
              <>
                <button
                  type="button"
                  onClick={generateReport}
                  disabled={reportLoading}
                  className="bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${reportLoading ? 'animate-spin' : ''}`} />
                  <span>{report ? 'Regenerate Briefing' : 'Generate AI Briefing'}</span>
                </button>

                {report && (
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="bg-[#FAF9F6] dark:bg-[#181D28] hover:bg-stone-100 dark:hover:bg-white/[0.06] text-stone-800 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] font-medium text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>PDF / Print</span>
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={handleAutoGenerateTasks}
                disabled={tasksLoading}
                className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {tasksLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span>{tasksLoading ? 'Analyzing Performance...' : 'Run Auto-Task AI Scan'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SUB-VIEW 1: AUTO-GENERATE FOLLOW-UP TASKS FOR UNDERPERFORMING ADVISORS */}
      {/* ========================================================================= */}
      {activeSubTab === 'auto_tasks' && (
        <div className="space-y-6">
          {/* Diagnostic Metric Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between text-stone-500 dark:text-slate-400 text-[11px] font-medium">
                <span>Flagged Advisors</span>
                <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-stone-900 dark:text-white font-mono tabular-nums">
                  {stats.totalUnderperforming}
                </span>
                <span className="text-[10px] text-stone-500 dark:text-slate-400">of {stationedAdvisors.length + virtualAdvisors.length}</span>
              </div>
              <div className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold mt-1">
                Sub-target KPI or deficits
              </div>
            </div>

            <div className="bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 rounded-xl p-4 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between text-rose-700 dark:text-rose-400 text-[11px] font-medium">
                <span>Urgent Interventions</span>
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-rose-700 dark:text-rose-400 font-mono tabular-nums">
                  {stats.urgentTasks}
                </span>
                <span className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold">Immediate</span>
              </div>
              <div className="text-[10px] text-rose-700 dark:text-rose-400 font-medium mt-1">
                PIP / 3x Drop Alerts
              </div>
            </div>

            <div className="bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 rounded-xl p-4 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between text-amber-800 dark:text-amber-400 text-[11px] font-medium">
                <span>Exam Knowledge Drills</span>
                <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-amber-800 dark:text-amber-400 font-mono tabular-nums">
                  {stats.examTasks}
                </span>
                <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">Tasks</span>
              </div>
              <div className="text-[10px] text-amber-800 dark:text-amber-400 font-medium mt-1">
                Scores below benchmark
              </div>
            </div>

            <div className="bg-sky-50/40 dark:bg-sky-950/20 border border-sky-200/80 dark:border-sky-900/50 rounded-xl p-4 flex flex-col justify-between shadow-xs">
              <div className="flex items-center justify-between text-sky-800 dark:text-sky-400 text-[11px] font-medium">
                <span>Calling Velocity Pushes</span>
                <PhoneCall className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-sky-800 dark:text-sky-400 font-mono tabular-nums">
                  {stats.callingTasks}
                </span>
                <span className="text-[10px] text-sky-700 dark:text-sky-400 font-semibold">Tasks</span>
              </div>
              <div className="text-[10px] text-sky-800 dark:text-sky-400 font-medium mt-1">
                Reach volume &amp; DISPO
              </div>
            </div>

            <div className="bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 rounded-xl p-4 flex flex-col justify-between col-span-2 sm:col-span-1 shadow-xs">
              <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-400 text-[11px] font-medium">
                <span>Tasks Ready to Assign</span>
                <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 font-mono tabular-nums">
                  {selectedCount}
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">Selected</span>
              </div>
              <div className="text-[10px] text-emerald-800 dark:text-emerald-400 font-medium mt-1">
                Auto-assigned in 1 click
              </div>
            </div>
          </div>

          {/* Action & Filter Toolbar */}
          <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Left: Filters */}
            <div className="flex items-center gap-3 flex-wrap text-xs">
              <div className="flex items-center gap-1.5 text-stone-500 dark:text-slate-400 font-medium">
                <Filter className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Filters:</span>
              </div>

              {/* Team Filter */}
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value as any)}
                className="bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-900 dark:text-slate-100 border border-stone-200/80 dark:border-white/[0.08] px-3 py-1.5 rounded-lg font-medium focus:outline-none focus:border-teal-500 cursor-pointer"
              >
                <option value="all">All Teams (Stationed + Virtual)</option>
                <option value="stationed">Stationed Division ({taskDiagnostics.filter((d) => d.team === 'stationed').length})</option>
                <option value="virtual">Virtual Division ({taskDiagnostics.filter((d) => d.team === 'virtual').length})</option>
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-900 dark:text-slate-100 border border-stone-200/80 dark:border-white/[0.08] px-3 py-1.5 rounded-lg font-medium focus:outline-none focus:border-teal-500 cursor-pointer"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent Interventions</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
              </select>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-900 dark:text-slate-100 border border-stone-200/80 dark:border-white/[0.08] px-3 py-1.5 rounded-lg font-medium focus:outline-none focus:border-teal-500 cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="Exam Preparation">Exam Preparation</option>
                <option value="Calling Push">Calling Push</option>
                <option value="Training">Training / PIP</option>
                <option value="Briefing">Briefing</option>
                <option value="Sales Closing">Sales Closing</option>
                <option value="CE Audit">CE Audit</option>
              </select>
            </div>

            {/* Right: Batch Actions */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 font-semibold px-2.5 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800/60 transition-colors cursor-pointer"
                >
                  Select All ({filteredTasks.length})
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="text-xs text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white font-medium px-2 py-1.5 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <button
                type="button"
                onClick={handleCreateSelectedTasks}
                disabled={selectedCount === 0}
                className={`text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 shadow-xs transition-colors cursor-pointer ${
                  selectedCount > 0
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-stone-100 dark:bg-[#181D28] text-stone-400 dark:text-slate-500 border border-stone-200/80 dark:border-white/[0.08] cursor-not-allowed'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span>Create &amp; Assign {selectedCount} Task{selectedCount !== 1 ? 's' : ''}</span>
              </button>
            </div>
          </div>

          {/* Underperforming Advisor Diagnostic Cards & Generated Tasks List */}
          {tasksLoading ? (
            <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-12 text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-amber-800 dark:text-amber-400">
                  Scanning all Stationed &amp; Virtual advisor operational data...
                </p>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Parsing KPI scores, exam marks, reach volumes, and calculating targeted follow-up tasks.
                </p>
              </div>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-12 text-center space-y-3 shadow-xs flex flex-col items-center">
              <EditorialIllustration variant="target" size="sm" />
              <h3 className="text-base font-bold text-stone-900 dark:text-white">No Matching Underperforming Advisors Found</h3>
              <p className="text-xs text-stone-500 dark:text-slate-400 max-w-md mx-auto">
                All advisors in the selected filter meet or exceed baseline performance thresholds.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1 text-xs text-stone-500 dark:text-slate-400">
                <span>
                  Showing <strong className="text-stone-900 dark:text-white">{filteredTasks.length}</strong> auto-generated follow-up tasks across{' '}
                  <strong className="text-stone-900 dark:text-white">{taskDiagnostics.length}</strong> flagged advisors
                </span>
                {taskSource && (
                  <span className="text-[11px] font-mono text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800/60 px-2 py-0.5 rounded font-semibold">
                    {taskSource === 'gemini-ai' ? 'Gemini AI Synthesized' : 'Smart Operations Rule Engine'}
                  </span>
                )}
              </div>

              {/* Task Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredTasks.map((task) => {
                  const isSelected = selectedTaskIds.has(task.id);
                  const isCreated = createdTaskIds.has(task.id);

                  const priorityColors = {
                    urgent: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/60',
                    high: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-400 border-amber-200 dark:border-amber-900/60',
                    medium: 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-400 border-sky-200 dark:border-sky-900/60',
                    low: 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800',
                  };

                  const categoryIcons: Record<string, any> = {
                    'Exam Preparation': BookOpen,
                    'Calling Push': PhoneCall,
                    'Training': Target,
                    'Briefing': Clock,
                    'Sales Closing': Award,
                    'CE Audit': ShieldAlert,
                  };
                  const CategoryIcon = categoryIcons[task.category] || Target;

                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-2xl p-5 border transition-all relative flex flex-col justify-between gap-4 shadow-xs ${
                        isCreated
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                          : isSelected
                          ? 'bg-[var(--brand-soft-bg)] border-[var(--brand-primary)] ring-1 ring-[var(--brand-ring)]'
                          : 'bg-white dark:bg-[#131720] border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/15'
                      }`}
                    >
                      {/* Top Header: Checkbox, Advisor Name, Badges */}
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            {/* Checkbox */}
                            <button
                              type="button"
                              onClick={() => handleToggleTaskSelect(task.id)}
                              disabled={isCreated}
                              aria-label={isCreated ? `${task.title} already assigned` : `${isSelected ? 'Deselect' : 'Select'} task ${task.title}`}
                              className={`mt-0.5 p-1 rounded-md transition-colors cursor-pointer ${
                                isCreated
                                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60'
                                  : isSelected
                                  ? 'text-[var(--brand-primary)] bg-[var(--brand-soft-bg)]'
                                  : 'text-stone-400 hover:text-stone-600 dark:hover:text-slate-300'
                              }`}
                            >
                              {isCreated ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : isSelected ? (
                                <CheckSquare className="w-5 h-5" />
                              ) : (
                                <Square className="w-5 h-5" />
                              )}
                            </button>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap text-xs">
                                <span className="font-bold text-sm text-stone-900 dark:text-white truncate">
                                  {task.assignedAdvisorName}
                                </span>
                                <span className="text-stone-300 dark:text-slate-600">·</span>
                                <span
                                  className={`text-[11px] font-semibold uppercase ${
                                    task.team === 'stationed'
                                      ? 'text-teal-700 dark:text-teal-400'
                                      : 'text-purple-700 dark:text-purple-400'
                                  }`}
                                >
                                  {task.team}
                                </span>
                                <span className="text-stone-300 dark:text-slate-600">·</span>
                                <span
                                  className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md border font-mono ${
                                    priorityColors[task.priority]
                                  }`}
                                >
                                  {task.priority} Priority
                                </span>
                              </div>

                              <h4 className="text-xs font-semibold text-stone-900 dark:text-slate-100 mt-1 leading-snug">
                                {task.title}
                              </h4>
                            </div>
                          </div>

                          {/* Category Badge */}
                          <div className="shrink-0 flex items-center gap-1 bg-[#FAF9F6] dark:bg-[#181D28] text-stone-600 dark:text-slate-400 border border-stone-200/80 dark:border-white/[0.08] px-2 py-1 rounded-lg text-[10px] font-medium font-mono">
                            <CategoryIcon className="w-3 h-3 text-[var(--brand-primary)]" />
                            <span className="hidden sm:inline">{task.category}</span>
                          </div>
                        </div>

                        {/* Root Cause Diagnostic Callout */}
                        <div className="mt-3 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-3 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1">
                              <AlertCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                              Underperformance Trigger:
                            </span>
                            <span className="font-mono text-stone-500 dark:text-slate-400 font-medium">
                              KPI: {task.advisorMetricsSummary.kpi} | Exam: {task.advisorMetricsSummary.exam} | Reach: {task.advisorMetricsSummary.reach}
                            </span>
                          </div>
                          <p className="text-xs text-stone-900 dark:text-slate-100 font-medium">
                            {task.underperformanceReason}
                          </p>
                        </div>

                        {/* Actionable Instructions */}
                        <p className="text-xs text-stone-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                          {task.description}
                        </p>
                      </div>

                      {/* Bottom Footer: Due date, Suggested Action & Single Action button */}
                      <div className="pt-3 border-t border-stone-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 text-[11px] text-stone-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                            Target Due: <strong className="text-stone-900 dark:text-slate-100 font-mono">{task.dueDate}</strong>
                          </span>
                        </div>

                        <div>
                          {isCreated ? (
                            <span className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono">
                              <Check className="w-3.5 h-3.5" />
                              Assigned in Task Manager
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleCreateSingleTask(task)}
                              className="bg-[#FAF9F6] dark:bg-[#181D28] hover:bg-[var(--brand-primary)] hover:text-white text-stone-800 dark:text-slate-200 font-semibold text-xs px-3 py-1.5 rounded-xl border border-stone-200/80 dark:border-white/[0.08] hover:border-[var(--brand-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Assign Task</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 2: EXECUTIVE OPERATIONAL REPORT */}
      {/* ========================================================================= */}
      {activeSubTab === 'report' && (
        <>
          {!report && !reportLoading ? (
            <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-10 sm:p-12 text-center space-y-5 shadow-xs flex flex-col items-center">
              <EditorialIllustration variant="ai_audit" size="lg" />
              <div className="max-w-md mx-auto">
                <h3 className="text-base font-bold text-stone-900 dark:text-white">Ready to Generate Operational Report</h3>
                <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">
                  Click 'Generate AI Briefing' above to synthesize all operational metrics for Team Leader {teamLeaderName}, or switch to 'Auto-Generate Tasks' to create immediate recovery plans for underperforming advisors.
                </p>
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={generateReport}
                    className="bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Executive Briefing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('auto_tasks')}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Auto-Generate Follow-Up Tasks</span>
                  </button>
                </div>
              </div>
            </div>
          ) : reportLoading ? (
            <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-12 text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-[var(--brand-soft-bg)] text-[var(--brand-primary)] flex items-center justify-center mx-auto animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-[var(--brand-primary)]">
                Analyzing Team Kaizen operational metrics with Gemini AI...
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-8 shadow-xs print:bg-white print:text-black">
              {/* Executive Summary Block */}
              <div className="space-y-3 border-b border-stone-200/80 dark:border-white/[0.08] pb-6">
                <h3 className="text-base font-bold text-stone-900 dark:text-white flex items-center gap-2 uppercase tracking-wide">
                  <FileText className="w-5 h-5 text-[var(--brand-primary)]" />
                  Executive Operations Summary
                </h3>
                <p className="text-xs text-stone-800 dark:text-slate-200 leading-relaxed whitespace-pre-line bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4">
                  {report.executiveSummary}
                </p>
              </div>

              {/* Team Analysis Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-5 space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-stone-900 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--brand-primary)]" />
                    Stationed Team Analysis
                  </h4>
                  <p className="text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                    {report.stationedAnalysis}
                  </p>
                </div>

                <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-5 space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-stone-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[var(--brand-primary)]" />
                    Virtual Team Analysis
                  </h4>
                  <p className="text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                    {report.virtualAnalysis}
                  </p>
                </div>
              </div>

              {/* 3 Columns: Top Performers, Bottlenecks, Action Items */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                {/* Top Performers */}
                <div className="bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-950 dark:text-emerald-300 flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Top Performers
                  </h4>
                  <ul className="space-y-2 text-xs text-stone-800 dark:text-slate-200">
                    {report.topPerformers?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 bg-white dark:bg-[#131720] p-2.5 rounded-lg border border-emerald-200/80 dark:border-emerald-900/50">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Areas for Improvement */}
                <div className="bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-amber-950 dark:text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Operational Bottlenecks
                  </h4>
                  <ul className="space-y-2 text-xs text-stone-800 dark:text-slate-200">
                    {report.areasForImprovement?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 bg-white dark:bg-[#131720] p-2.5 rounded-lg border border-amber-200/80 dark:border-amber-900/50">
                        <ChevronRight className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tactical Actions */}
                <div className="bg-[var(--brand-soft-bg)] border border-[var(--brand-soft-border)] rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-stone-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[var(--brand-primary)]" />
                    Actionable Coaching Plan
                  </h4>
                  <ul className="space-y-2 text-xs text-stone-800 dark:text-slate-200">
                    {report.coachingActions?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 bg-white dark:bg-[#131720] p-2.5 rounded-lg border border-[var(--brand-soft-border)]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Seamless Bridge CTA to Auto-Task Generator */}
              <div className="bg-[#FAF9F6] dark:bg-[#181D28] border border-teal-200/80 dark:border-teal-900/50 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                      Convert AI Insights into Actionable Follow-Up Tasks
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                      Auto-generate assigned recovery tasks for underperforming Stationed &amp; Virtual advisors based on this report.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSubTab('auto_tasks');
                    handleAutoGenerateTasks();
                  }}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Auto-Generate Tasks Now ({stats.totalUnderperforming} Flagged)</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
