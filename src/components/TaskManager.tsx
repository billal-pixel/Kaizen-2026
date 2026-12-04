import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TaskItem, TeamType, StationedAdvisor, VirtualAdvisor } from '../types';
import { getNumericKpi, formatKpiDisplay } from '../utils/sheetParser';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  AlertCircle, 
  User, 
  Filter, 
  Trash2, 
  CheckCircle2, 
  List, 
  Kanban, 
  X, 
  Calendar, 
  Sparkles, 
  Flame, 
  AlertTriangle, 
  Zap, 
  TrendingDown, 
  TrendingUp, 
  ShieldAlert, 
  ArrowRight, 
  ChevronRight, 
  Info,
  Circle,
  RotateCcw,
  Search
} from 'lucide-react';
import { playKaizenCompletionSound, getRandomKaizenReward } from '../utils/microRewards';
import { EditorialIllustration } from './EditorialIllustration';

interface TaskManagerProps {
  tasks: TaskItem[];
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  onAddTask: (task: TaskItem) => void;
  onUpdateTaskStatus: (id: string, newStatus: TaskItem['status']) => void;
  onDeleteTask: (id: string) => void;
  onSelectAdvisor?: (advisor: StationedAdvisor | VirtualAdvisor, type: TeamType) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export type UrgencyLevel = 'critical' | 'elevated' | 'moderate' | 'normal' | 'completed';

export interface TaskUrgencyAssessment {
  level: UrgencyLevel;
  isUrgent: boolean;
  score: number;
  daysDiff: number;
  dueText: string;
  reasons: string[];
  primaryReason: string;
  advisor: StationedAdvisor | VirtualAdvisor | null;
  advisorType: TeamType;
  advisorKpi: number;
  isLowKpiAdvisor: boolean;
  badgeLabel: string;
  badgeColors: {
    bg: string;
    border: string;
    text: string;
    dot: string;
    pulseGlow: string;
    rowBg: string;
    leftBorder: string;
  };
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  stationedAdvisors,
  virtualAdvisors,
  onAddTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onSelectAdvisor,
  onShowToast,
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>(() => {
    try {
      return localStorage.getItem('kaizen_tasks_view_mode') === 'list' ? 'list' : 'kanban';
    } catch {
      return 'kanban';
    }
  });
  const handleChangeViewMode = (mode: 'kanban' | 'list') => {
    setViewMode(mode);
    try {
      localStorage.setItem('kaizen_tasks_view_mode', mode);
    } catch {
      // ignore
    }
  };
  const [burstTaskId, setBurstTaskId] = useState<string | null>(null);
  const [teamFilter, setTeamFilter] = useState<'all' | TeamType>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'critical' | 'all_urgent' | 'low_kpi' | 'due_soon'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | TaskItem['status']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New task state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [team, setTeam] = useState<TeamType>('stationed');
  const [assignedAdvisorId, setAssignedAdvisorId] = useState('');
  const [category, setCategory] = useState<TaskItem['category']>('Calling Push');
  const [priority, setPriority] = useState<TaskItem['priority']>('medium');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const hasActiveFilters =
    urgencyFilter !== 'all' ||
    teamFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim() !== '';

  const handleResetFilters = () => {
    setUrgencyFilter('all');
    setTeamFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  // Map advisor helper
  const getAdvisorForTask = (task: TaskItem): { 
    advisor: StationedAdvisor | VirtualAdvisor | null; 
    type: TeamType; 
    kpi: number; 
    isLowKpi: boolean 
  } => {
    let found: StationedAdvisor | VirtualAdvisor | null = null;
    let type: TeamType = task.team;
    let kpi = 0;

    if (task.team === 'stationed') {
      const adv = stationedAdvisors.find(
        (a) => a.id === task.assignedAdvisorId || a.advisorName.toLowerCase() === task.assignedAdvisorName.toLowerCase()
      );
      if (adv) {
        found = adv;
        kpi = getNumericKpi(adv.totalKpiScore);
      }
    } else {
      const adv = virtualAdvisors.find(
        (a) => a.id === task.assignedAdvisorId || a.advisorName.toLowerCase() === task.assignedAdvisorName.toLowerCase()
      );
      if (adv) {
        found = adv;
        kpi = getNumericKpi(adv.overallKpi);
      }
    }

    const isLowKpi = found !== null && kpi > 0 && kpi < 80;
    return { advisor: found, type, kpi, isLowKpi };
  };

  // Comprehensive Urgency & Risk Calculation Engine
  const assessTaskUrgency = (task: TaskItem): TaskUrgencyAssessment => {
    const { advisor, type, kpi, isLowKpi } = getAdvisorForTask(task);

    if (task.status === 'completed') {
      return {
        level: 'completed',
        isUrgent: false,
        score: 0,
        daysDiff: 999,
        dueText: 'Completed',
        reasons: ['Task marked completed'],
        primaryReason: 'Completed',
        advisor,
        advisorType: type,
        advisorKpi: kpi,
        isLowKpiAdvisor: isLowKpi,
        badgeLabel: 'Completed',
        badgeColors: {
          bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          border: 'border-emerald-300 dark:border-emerald-800/60',
          text: 'text-emerald-700 dark:text-emerald-300',
          dot: 'bg-emerald-500',
          pulseGlow: '',
          rowBg: 'hover:bg-stone-50 dark:hover:bg-white/[0.03]',
          leftBorder: '',
        },
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let daysDiff = 999;
    let dueText = 'No Due Date';

    if (task.dueDate) {
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      const diffMs = due.getTime() - today.getTime();
      daysDiff = Math.round(diffMs / (1000 * 60 * 60 * 24));

      if (daysDiff < 0) {
        dueText = `Overdue by ${Math.abs(daysDiff)}d`;
      } else if (daysDiff === 0) {
        dueText = 'Due Today';
      } else if (daysDiff === 1) {
        dueText = 'Due Tomorrow';
      } else {
        dueText = `Due in ${daysDiff}d`;
      }
    }

    const reasons: string[] = [];
    let riskScore = 0;

    // 1. Deadline Proximity Evaluation
    if (daysDiff < 0) {
      riskScore += 65 + Math.min(Math.abs(daysDiff) * 5, 25);
      reasons.push(`Overdue by ${Math.abs(daysDiff)}d`);
    } else if (daysDiff === 0) {
      riskScore += 50;
      reasons.push('Deadline is Today');
    } else if (daysDiff === 1) {
      riskScore += 35;
      reasons.push('Due Tomorrow');
    } else if (daysDiff === 2) {
      riskScore += 25;
      reasons.push('Due in 2 days');
    } else if (daysDiff <= 4) {
      riskScore += 15;
      reasons.push(`Due in ${daysDiff} days`);
    }

    // 2. Advisor Performance Risk Evaluation
    if (kpi > 0) {
      if (kpi < 60) {
        riskScore += 35;
        reasons.push(`Critical Advisor Risk (${kpi}% KPI)`);
      } else if (kpi < 75) {
        riskScore += 25;
        reasons.push(`Underperforming Advisor (${kpi}% KPI)`);
      } else if (kpi < 82) {
        riskScore += 15;
        reasons.push(`Advisor Below Target (${kpi}% KPI)`);
      }
    }

    // 3. Task Priority Weight
    if (task.priority === 'urgent') {
      riskScore += 30;
      reasons.push('Explicit Urgent Priority');
    } else if (task.priority === 'high') {
      riskScore += 15;
      reasons.push('High Priority Target');
    }

    // Urgency Classification
    const isCritical =
      daysDiff < 0 ||
      (daysDiff === 0 && (isLowKpi || task.priority === 'urgent' || task.priority === 'high')) ||
      (daysDiff <= 1 && isLowKpi) ||
      (task.priority === 'urgent' && daysDiff <= 3) ||
      riskScore >= 60;

    const isElevated =
      !isCritical &&
      (daysDiff === 0 ||
        daysDiff === 1 ||
        (daysDiff <= 3 && (isLowKpi || task.priority === 'high')) ||
        riskScore >= 35);

    const isModerate =
      !isCritical && !isElevated && (daysDiff <= 5 || task.priority === 'high' || riskScore >= 20);

    let level: UrgencyLevel = 'normal';
    let badgeLabel = 'On Track';
    let badgeColors = {
      bg: 'bg-stone-100 dark:bg-white/[0.04]',
      border: 'border-stone-200/80 dark:border-white/[0.08]',
      text: 'text-stone-600 dark:text-slate-400',
      dot: 'bg-stone-400',
      pulseGlow: '',
      rowBg: 'hover:bg-stone-50 dark:hover:bg-white/[0.03]',
      leftBorder: '',
    };

    if (isCritical) {
      level = 'critical';
      badgeLabel = daysDiff < 0 ? 'CRITICAL • Overdue' : 'CRITICAL • Urgent Push';
      badgeColors = {
        bg: 'bg-rose-50 dark:bg-rose-950/60',
        border: 'border-rose-300 dark:border-rose-600/80',
        text: 'text-rose-700 dark:text-rose-300',
        dot: 'bg-rose-500',
        pulseGlow: 'ring-1 ring-rose-500/35 shadow-sm',
        rowBg: 'bg-rose-50/60 dark:bg-rose-950/20 hover:bg-rose-100/60 dark:hover:bg-rose-950/30',
        leftBorder: '',
      };
    } else if (isElevated) {
      level = 'elevated';
      badgeLabel = 'ELEVATED • Attention Needed';
      badgeColors = {
        bg: 'bg-amber-50 dark:bg-amber-950/50',
        border: 'border-amber-300 dark:border-amber-600/70',
        text: 'text-amber-800 dark:text-amber-300',
        dot: 'bg-amber-500',
        pulseGlow: 'ring-1 ring-amber-500/30 shadow-sm dark:shadow-md shadow-amber-500/20 dark:shadow-amber-950/30',
        rowBg: 'bg-amber-50/60 dark:bg-amber-950/15 hover:bg-amber-100/60 dark:hover:bg-amber-950/25',
        leftBorder: '',
      };
    } else if (isModerate) {
      level = 'moderate';
      badgeLabel = 'MODERATE • Monitoring';
      badgeColors = {
        bg: 'bg-sky-50 dark:bg-blue-950/40',
        border: 'border-sky-300 dark:border-blue-700/60',
        text: 'text-sky-700 dark:text-blue-300',
        dot: 'bg-sky-500',
        pulseGlow: '',
        rowBg: 'hover:bg-stone-50 dark:hover:bg-white/[0.03]',
        leftBorder: '',
      };
    }

    return {
      level,
      isUrgent: isCritical || isElevated,
      score: Math.min(riskScore, 100),
      daysDiff,
      dueText,
      reasons,
      primaryReason: reasons[0] || 'Standard pacing',
      advisor,
      advisorType: type,
      advisorKpi: kpi,
      isLowKpiAdvisor: isLowKpi,
      badgeLabel,
      badgeColors,
    };
  };

  // Map all tasks with their computed urgency assessments
  const tasksWithAssessment = useMemo(() => {
    return tasks.map((task) => ({
      task,
      urgency: assessTaskUrgency(task),
    }));
  }, [tasks, stationedAdvisors, virtualAdvisors]);

  // Urgency & Status Summary KPI Counts
  const summaryStats = useMemo(() => {
    const total = tasksWithAssessment.length;
    const criticalCount = tasksWithAssessment.filter((t) => t.urgency.level === 'critical').length;
    const elevatedCount = tasksWithAssessment.filter((t) => t.urgency.level === 'elevated').length;
    const lowKpiAssignedCount = tasksWithAssessment.filter(
      (t) => t.task.status !== 'completed' && t.urgency.isLowKpiAdvisor
    ).length;
    const dueSoonCount = tasksWithAssessment.filter(
      (t) => t.task.status !== 'completed' && t.urgency.daysDiff <= 1
    ).length;
    const todoCount = tasksWithAssessment.filter((t) => t.task.status === 'todo').length;
    const inProgressCount = tasksWithAssessment.filter((t) => t.task.status === 'in_progress').length;
    const reviewCount = tasksWithAssessment.filter((t) => t.task.status === 'review').length;
    const completedCount = tasksWithAssessment.filter((t) => t.task.status === 'completed').length;
    const activeCount = total - completedCount;

    return {
      total,
      activeCount,
      todoCount,
      inProgressCount,
      reviewCount,
      criticalCount,
      elevatedCount,
      totalUrgent: criticalCount + elevatedCount,
      lowKpiAssignedCount,
      dueSoonCount,
      completedCount,
    };
  }, [tasksWithAssessment]);

  // Filter Tasks
  const filteredTasks = useMemo(() => {
    return tasksWithAssessment.filter(({ task, urgency }) => {
      const matchesTeam = teamFilter === 'all' || task.team === teamFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      
      let matchesStatus = true;
      if (statusFilter === 'active') {
        matchesStatus = task.status !== 'completed';
      } else if (statusFilter !== 'all') {
        matchesStatus = task.status === statusFilter;
      }

      let matchesUrgency = true;
      if (urgencyFilter === 'critical') {
        matchesUrgency = urgency.level === 'critical';
      } else if (urgencyFilter === 'all_urgent') {
        matchesUrgency = urgency.isUrgent;
      } else if (urgencyFilter === 'low_kpi') {
        matchesUrgency = urgency.isLowKpiAdvisor && task.status !== 'completed';
      } else if (urgencyFilter === 'due_soon') {
        matchesUrgency = urgency.daysDiff <= 1 && task.status !== 'completed';
      }

      let matchesSearch = true;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        matchesSearch =
          task.title.toLowerCase().includes(query) ||
          task.assignedAdvisorName.toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query) ||
          urgency.reasons.some((r) => r.toLowerCase().includes(query));
      }

      return matchesTeam && matchesPriority && matchesStatus && matchesUrgency && matchesSearch;
    });
  }, [tasksWithAssessment, teamFilter, priorityFilter, statusFilter, urgencyFilter, searchQuery]);

  // Status progression helpers
  const getNextStatus = (current: TaskItem['status']): TaskItem['status'] => {
    switch (current) {
      case 'todo': return 'in_progress';
      case 'in_progress': return 'review';
      case 'review': return 'completed';
      case 'completed': return 'todo';
    }
  };

  const getStatusLabel = (status: TaskItem['status']): string => {
    switch (status) {
      case 'todo': return 'To Do';
      case 'in_progress': return 'In Progress';
      case 'review': return 'Under Review';
      case 'completed': return 'Completed';
    }
  };

  const handleToggleComplete = (taskId: string, currentStatus: TaskItem['status']) => {
    const isNowCompleted = currentStatus !== 'completed';
    if (isNowCompleted) {
      playKaizenCompletionSound();
      setBurstTaskId(taskId);
      setTimeout(() => setBurstTaskId(null), 1200);
      if (onShowToast) {
        onShowToast(getRandomKaizenReward(), 'success');
      }
    }
    onUpdateTaskStatus(taskId, isNowCompleted ? 'completed' : 'todo');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let advisorName = 'Unassigned';
    if (team === 'stationed') {
      const found = stationedAdvisors.find((a) => a.id === assignedAdvisorId);
      if (found) advisorName = found.advisorName;
    } else {
      const found = virtualAdvisors.find((a) => a.id === assignedAdvisorId);
      if (found) advisorName = found.advisorName;
    }

    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      team,
      assignedAdvisorId,
      assignedAdvisorName: advisorName,
      priority,
      status: 'todo',
      category,
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAddTask(newTask);
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
  };

  const statusColumns: { id: TaskItem['status']; label: string; color: string; badgeColor: string }[] = [
    { id: 'todo', label: 'To Do', color: 'border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#131720]', badgeColor: 'bg-stone-400 dark:bg-slate-500' },
    { id: 'in_progress', label: 'In Progress', color: 'border-sky-200/80 dark:border-sky-500/20 bg-sky-50/40 dark:bg-[#131720]', badgeColor: 'bg-sky-500' },
    { id: 'review', label: 'Under Review', color: 'border-amber-200/80 dark:border-amber-500/20 bg-amber-50/40 dark:bg-[#131720]', badgeColor: 'bg-amber-500' },
    { id: 'completed', label: 'Completed', color: 'border-emerald-200/80 dark:border-emerald-500/20 bg-emerald-50/40 dark:bg-[#131720]', badgeColor: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <EditorialIllustration
            variant="tasks"
            size="sm"
            className="hidden sm:block shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
              <span className="text-[var(--brand-primary)] font-semibold">Task Management Hub</span>
              <span className="text-stone-300 dark:text-slate-600">·</span>
              <span className="tabular-nums">{tasks.length} total tasks</span>
            </div>
            <h2 className="card-title text-xl sm:text-2xl font-bold text-stone-900 dark:text-white tracking-tight mt-1">
              Kaizen Team Task Management
            </h2>
            <p className="subtext text-xs text-stone-600 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
              Operational tasks prioritized by deadline proximity and assigned advisor performance telemetry.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* View Toggle */}
          <div className="flex items-center bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-1">
            <button
              type="button"
              onClick={() => handleChangeViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs border border-stone-200/80 dark:border-white/[0.08]'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white border border-transparent'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => handleChangeViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs border border-stone-200/80 dark:border-white/[0.08]'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white border border-transparent'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-900 text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Assign New Task</span>
          </button>
        </div>
      </div>

      {/* Auto-Urgency Telemetry & Risk Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
        {/* Critical Urgent Count */}
        <button
          onClick={() => setUrgencyFilter(urgencyFilter === 'critical' ? 'all' : 'critical')}
          className={`kpi-card metric-box p-4 rounded-2xl border text-left transition-colors group cursor-pointer ${
            urgencyFilter === 'critical'
              ? 'bg-rose-50/70 dark:bg-rose-950/35 border-rose-300 dark:border-rose-500/50 ring-1 ring-rose-500/20'
              : 'bg-white dark:bg-[#131720] hover:bg-[#FAF9F6] dark:hover:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-rose-300 dark:hover:border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="label-text text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              Critical Urgent
            </span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="metric-value text-2xl font-bold text-rose-600 dark:text-rose-400 font-mono">{summaryStats.criticalCount}</span>
            <span className="subtext text-[11px] text-stone-500 dark:text-slate-400">immediate action</span>
          </div>
        </button>

        {/* Elevated & Upcoming Attention */}
        <button
          onClick={() => setUrgencyFilter(urgencyFilter === 'all_urgent' ? 'all' : 'all_urgent')}
          className={`kpi-card metric-box p-4 rounded-2xl border text-left transition-colors group cursor-pointer ${
            urgencyFilter === 'all_urgent'
              ? 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-300 dark:border-amber-500/50 ring-1 ring-amber-500/20'
              : 'bg-white dark:bg-[#131720] hover:bg-[#FAF9F6] dark:hover:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-amber-300 dark:hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="label-text text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Urgent / Elevated
            </span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="metric-value text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono">{summaryStats.totalUrgent}</span>
            <span className="subtext text-[11px] text-stone-500 dark:text-slate-400">near deadline</span>
          </div>
        </button>

        {/* Low KPI Advisor Assigned Tasks */}
        <button
          onClick={() => setUrgencyFilter(urgencyFilter === 'low_kpi' ? 'all' : 'low_kpi')}
          className={`kpi-card metric-box p-4 rounded-2xl border text-left transition-colors group cursor-pointer ${
            urgencyFilter === 'low_kpi'
              ? 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-300 dark:border-indigo-500/50 ring-1 ring-indigo-500/20'
              : 'bg-white dark:bg-[#131720] hover:bg-[#FAF9F6] dark:hover:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-indigo-300 dark:hover:border-indigo-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="label-text text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-indigo-500" />
              Advisor &lt;80% KPI
            </span>
            <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">Support</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="metric-value text-2xl font-bold text-indigo-600 dark:text-indigo-400 font-mono">{summaryStats.lowKpiAssignedCount}</span>
            <span className="subtext text-[11px] text-stone-500 dark:text-slate-400">needing supervision</span>
          </div>
        </button>

        {/* Imminent Deadlines (<= 24-48h) */}
        <button
          onClick={() => setUrgencyFilter(urgencyFilter === 'due_soon' ? 'all' : 'due_soon')}
          className={`kpi-card metric-box p-4 rounded-2xl border text-left transition-colors group cursor-pointer ${
            urgencyFilter === 'due_soon'
              ? 'bg-sky-50/70 dark:bg-cyan-950/35 border-sky-300 dark:border-cyan-500/50 ring-1 ring-sky-500/20'
              : 'bg-white dark:bg-[#131720] hover:bg-[#FAF9F6] dark:hover:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-sky-300 dark:hover:border-cyan-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="label-text text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-500 dark:text-cyan-400" />
              Due &le; 48 Hours
            </span>
            <span className="text-[10px] font-mono text-sky-600 dark:text-cyan-400 font-semibold">Pacing</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="metric-value text-2xl font-bold text-sky-600 dark:text-cyan-400 font-mono">{summaryStats.dueSoonCount}</span>
            <span className="subtext text-[11px] text-stone-500 dark:text-slate-400">today or tomorrow</span>
          </div>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Smart Urgency Filter */}
          <div className="flex items-center gap-1.5 text-stone-700 dark:text-slate-300 font-medium">
            <Flame className="w-3.5 h-3.5 text-rose-500" />
            <span>Urgency:</span>
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value as any)}
              className="bg-[#FAF9F6] dark:bg-[#0F131B] text-rose-700 dark:text-rose-400 border border-stone-200/80 dark:border-white/[0.08] px-2.5 py-1.5 rounded-lg font-semibold focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              <option value="all">All Tasks</option>
              <option value="critical">Critical Urgent Only</option>
              <option value="all_urgent">All Urgent / Elevated</option>
              <option value="low_kpi">Assigned to &lt;80% KPI Advisor</option>
              <option value="due_soon">Due Today or Tomorrow</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-stone-700 dark:text-slate-300 font-medium">
            <Filter className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
            <span>Team:</span>
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value as any)}
              className="bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-800 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] px-2.5 py-1.5 rounded-lg font-semibold focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer"
            >
              <option value="all">All Teams</option>
              <option value="stationed">Stationed Team</option>
              <option value="virtual">Virtual Team</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-stone-700 dark:text-slate-300 font-medium">
            <span>Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-800 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] px-2.5 py-1.5 rounded-lg font-semibold focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-stone-700 dark:text-slate-300 font-medium">
            <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-800 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] px-2.5 py-1.5 rounded-lg font-semibold focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer"
            >
              <option value="all">All Statuses ({summaryStats.total})</option>
              <option value="active">Active Only ({summaryStats.activeCount})</option>
              <option value="todo">To Do ({summaryStats.todoCount})</option>
              <option value="in_progress">In Progress ({summaryStats.inProgressCount})</option>
              <option value="review">Review ({summaryStats.reviewCount})</option>
              <option value="completed">Completed ({summaryStats.completedCount})</option>
            </select>
          </div>

          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search task, advisor, or reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg pl-8 pr-7 py-1.5 text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--brand-primary)] text-xs w-52 sm:w-60 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear task search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-stone-500 dark:text-slate-400 font-mono tabular-nums">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-2.5 py-1 rounded-lg text-xs font-sans font-semibold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
          <span>
            Showing <span className="text-stone-900 dark:text-slate-100 font-semibold">{filteredTasks.length}</span> of {tasks.length} tasks
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* KANBAN VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {statusColumns.map((col) => {
            const colTasks = filteredTasks.filter(({ task }) => task.status === col.id);

            return (
              <div
                key={col.id}
                className={`border rounded-2xl p-4 min-h-[460px] flex flex-col justify-between ${col.color} transition-all shadow-xs`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-stone-200/80 dark:border-white/[0.08]">
                    <span className="font-semibold text-stone-800 dark:text-slate-100 text-xs uppercase tracking-wider flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${col.badgeColor}`} />
                      {col.label}
                    </span>
                    <span className="bg-white dark:bg-[#181D28] text-stone-700 dark:text-slate-200 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border border-stone-200/80 dark:border-white/[0.08] font-mono tabular-nums">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3 min-h-[80px]">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {colTasks.map(({ task, urgency }) => (
                        <motion.div
                          layout
                          key={task.id}
                          initial={{ opacity: 0, scale: 0.96, y: -4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.94, x: 16, transition: { duration: 0.18, ease: 'easeOut' } }}
                          transition={{
                            layout: { type: 'spring', stiffness: 350, damping: 28 },
                            opacity: { duration: 0.2 },
                            scale: { duration: 0.2 },
                          }}
                          className={`border rounded-xl p-3.5 shadow-2xs space-y-2.5 transition-colors group relative ${
                            urgency.level === 'critical'
                              ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-700/60'
                              : urgency.level === 'elevated'
                              ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-700/60'
                              : 'bg-white dark:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/20'
                          }`}
                        >
                          {/* Top Urgency & Risk Indicator Chip */}
                          <div className="flex items-center justify-between gap-1.5">
                            {/* Color-Coded Urgency Indicator */}
                            <div
                              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${urgency.badgeColors.bg} ${urgency.badgeColors.border} ${urgency.badgeColors.text}`}
                              title={urgency.reasons.join(' • ')}
                            >
                              {urgency.level === 'critical' ? (
                                <Flame className="w-3 h-3 text-rose-500 shrink-0" />
                              ) : urgency.level === 'elevated' ? (
                                <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                              ) : urgency.level === 'completed' ? (
                                <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              ) : (
                                <span className={`w-1.5 h-1.5 rounded-full ${urgency.badgeColors.dot}`} />
                              )}
                              <span className="truncate max-w-[150px]">{urgency.badgeLabel}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onDeleteTask(task.id)}
                              aria-label={`Delete task ${task.title}`}
                              className="text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                              title="Delete Task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Task Title & Description */}
                          <div>
                            <h4 className="font-semibold text-stone-900 dark:text-slate-100 text-xs leading-snug">{task.title}</h4>
                            {task.description && (
                              <p className="text-[11px] text-stone-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                                {task.description}
                              </p>
                            )}
                          </div>

                          {/* Urgency Diagnostic Reason Banner (if critical or elevated) */}
                          {urgency.isUrgent && (
                            <div className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[10px]">
                              <span className="text-stone-700 dark:text-slate-300 font-medium truncate max-w-[160px]">
                                {urgency.primaryReason}
                              </span>
                              <span
                                className={`font-mono font-semibold tabular-nums ${
                                  urgency.daysDiff < 0
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : urgency.daysDiff === 0
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-indigo-600 dark:text-indigo-400'
                                }`}
                              >
                                {urgency.dueText}
                              </span>
                            </div>
                          )}

                          {/* Assigned Advisor Info with Live Performance Indicator */}
                          <div className="flex items-center justify-between text-[11px] pt-2 border-t border-stone-200/70 dark:border-white/[0.06]">
                            <button
                              onClick={() => {
                                if (urgency.advisor && onSelectAdvisor) {
                                  onSelectAdvisor(urgency.advisor, urgency.advisorType);
                                }
                              }}
                              className="flex items-center gap-1.5 text-stone-800 dark:text-slate-200 hover:text-[var(--brand-primary)] font-semibold truncate max-w-[140px] text-left cursor-pointer group/adv"
                              title={`View ${task.assignedAdvisorName}'s performance details`}
                            >
                              <User className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
                              <span className="truncate group-hover/adv:underline">{task.assignedAdvisorName}</span>
                            </button>

                            {/* Advisor KPI Indicator Tag */}
                            {urgency.advisorKpi > 0 && (
                              <span
                                className={`text-[10px] font-mono font-semibold tabular-nums px-1.5 py-0.5 rounded border shrink-0 ${
                                  urgency.advisorKpi < 75
                                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                    : urgency.advisorKpi < 85
                                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                }`}
                                title={`Advisor Current Performance Score: ${urgency.advisorKpi}% KPI`}
                              >
                                {urgency.advisorKpi}% KPI
                              </span>
                            )}
                          </div>

                          {/* Due Date & Category Row */}
                          <div className="flex items-center justify-between text-[10px] text-stone-500 dark:text-slate-400 font-medium">
                            <span className="text-stone-600 dark:text-slate-400">{task.category}</span>
                            <span className="flex items-center gap-1 font-mono tabular-nums text-stone-600 dark:text-slate-400 font-semibold">
                              <Clock className="w-3 h-3 text-stone-400 dark:text-slate-500" />
                              {task.dueDate}
                            </span>
                          </div>

                          {/* Status Change Selector & Quick Move */}
                          <div className="pt-1 flex items-center gap-1.5">
                            <select
                              value={task.status}
                              onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as any)}
                              className="flex-1 bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-[11px] text-stone-900 dark:text-slate-100 rounded-lg px-2 py-1.5 font-semibold focus:outline-none cursor-pointer hover:border-stone-300 dark:hover:border-white/20 focus:border-[var(--brand-primary)] transition-colors"
                            >
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="review">Under Review</option>
                              <option value="completed">Completed</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => onUpdateTaskStatus(task.id, getNextStatus(task.status))}
                              aria-label={task.status === 'completed' ? `Reopen task ${task.title}` : `Advance ${task.title} to ${getStatusLabel(getNextStatus(task.status))}`}
                              className="p-1.5 bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-white/[0.06] text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white rounded-lg border border-stone-200/80 dark:border-white/[0.08] transition-colors cursor-pointer shrink-0"
                              title={task.status === 'completed' ? 'Reopen as To Do' : `Advance to ${getStatusLabel(getNextStatus(task.status))}`}
                            >
                              {task.status === 'completed' ? (
                                <RotateCcw className="w-3.5 h-3.5" />
                              ) : (
                                <ArrowRight className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {colTasks.length === 0 && (
                      <motion.div
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-28 rounded-xl border border-dashed border-stone-300 dark:border-white/[0.08] flex flex-col items-center justify-center text-stone-500 dark:text-slate-400 text-[11px] gap-1 p-3 text-center"
                      >
                        <CheckSquare className="w-4 h-4 opacity-40" />
                        <span>No tasks in {col.label.toLowerCase()}</span>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ========================================================================= */
        /* ========================================================================= */
        /* LIST VIEW WITH MODERN LAYOUT ANIMATIONS (SLIDE & FADE IN/OUT) */
        /* ========================================================================= */
        <div className="space-y-3">
          {/* Interactive Status Filter Tabs */}
          <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-2.5 shadow-2xs flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {[
                { id: 'all', label: 'All Tasks', count: summaryStats.total },
                { id: 'active', label: 'Active', count: summaryStats.activeCount },
                { id: 'todo', label: 'To Do', count: summaryStats.todoCount },
                { id: 'in_progress', label: 'In Progress', count: summaryStats.inProgressCount },
                { id: 'review', label: 'Under Review', count: summaryStats.reviewCount },
                { id: 'completed', label: 'Completed', count: summaryStats.completedCount },
              ].map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setStatusFilter(tab.id as any)}
                    className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-900'
                        : 'bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white border border-stone-200/80 dark:border-white/[0.08]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-semibold tabular-nums ${
                        isActive ? 'bg-white/20 dark:bg-stone-900/15 text-white dark:text-stone-900' : 'bg-white dark:bg-[#181D28] text-stone-600 dark:text-slate-400 border border-stone-200/80 dark:border-white/[0.08]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-stone-500 dark:text-slate-400 font-mono hidden sm:block">
              Click status icon to toggle complete
            </div>
          </div>

          {/* Column Header Guide on Desktop */}
          <div className="hidden lg:grid grid-cols-12 gap-3 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
            <div className="col-span-1">Status</div>
            <div className="col-span-2">Urgency & Risk</div>
            <div className="col-span-3">Task Title & Details</div>
            <div className="col-span-2">Assigned Advisor</div>
            <div className="col-span-1">Priority</div>
            <div className="col-span-1">Due Date</div>
            <div className="col-span-1">Workflow</div>
            <div className="col-span-1 text-center">Action</div>
          </div>

          {/* Animated List Items Container */}
          <div className="space-y-2.5">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredTasks.map(({ task, urgency }) => (
                <motion.div
                  layout
                  key={task.id}
                  initial={{ opacity: 0, x: -16, y: -4 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{
                    opacity: 0,
                    x: 24,
                    transition: { duration: 0.18, ease: 'easeOut' },
                  }}
                  transition={{
                    layout: { type: 'spring', stiffness: 350, damping: 28 },
                    opacity: { duration: 0.2 },
                    x: { duration: 0.2 },
                  }}
                  className={`bg-white dark:bg-[#131720] border rounded-xl p-3.5 shadow-2xs transition-colors group relative ${
                    task.status === 'completed'
                      ? 'bg-stone-50/70 dark:bg-[#0F131B] border-stone-200/80 dark:border-white/[0.08]'
                      : urgency.level === 'critical'
                      ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/90 dark:border-rose-800/60'
                      : urgency.level === 'elevated'
                      ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200/90 dark:border-amber-800/60'
                      : 'border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/20'
                  } ${urgency.badgeColors.leftBorder}`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                    {/* Status Checkbox / Quick Complete with Celebratory Particle Burst */}
                    <div className="col-span-1 flex items-center gap-2">
                      <div className="relative flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleToggleComplete(task.id, task.status)}
                          aria-label={task.status === 'completed' ? `Reopen task ${task.title}` : `Mark ${task.title} as completed`}
                          className="cursor-pointer p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-white/[0.06] text-stone-400 hover:text-[var(--brand-primary)] transition-colors shrink-0"
                          title={task.status === 'completed' ? 'Reopen Task (Set to To Do)' : 'Mark Task as Completed'}
                        >
                          {task.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-stone-300 dark:text-slate-600 group-hover:text-[var(--brand-primary)] transition-colors" />
                          )}
                        </button>

                        {/* Celebratory Particle Ring */}
                        {burstTaskId === task.id && (
                          <div className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center">
                            {[...Array(8)].map((_, i) => {
                              const angle = (i * 45) * (Math.PI / 180);
                              const dist = 24;
                              const x = Math.cos(angle) * dist;
                              const y = Math.sin(angle) * dist;
                              return (
                                <motion.span
                                  key={i}
                                  initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                                  animate={{ opacity: 0, scale: [0, 1.4, 0.3], x, y }}
                                  transition={{ duration: 0.65, ease: 'easeOut' }}
                                  className={`absolute w-1.5 h-1.5 rounded-full ${
                                    i % 3 === 0 ? 'bg-amber-400' : i % 3 === 1 ? 'bg-emerald-400' : 'bg-indigo-400'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        )}
                      </div>
                      <span className="lg:hidden text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        {getStatusLabel(task.status)}
                      </span>
                    </div>

                    {/* Urgency & Risk Indicator */}
                    <div className="col-span-2">
                      <div className="flex flex-col gap-1">
                        <div
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-semibold border w-fit ${urgency.badgeColors.bg} ${urgency.badgeColors.border} ${urgency.badgeColors.text}`}
                          title={urgency.reasons.join(' • ')}
                        >
                          {urgency.level === 'critical' ? (
                            <Flame className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          ) : urgency.level === 'elevated' ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          ) : urgency.level === 'completed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <span className={`w-1.5 h-1.5 rounded-full ${urgency.badgeColors.dot}`} />
                          )}
                          <span className="truncate max-w-[130px]">{urgency.badgeLabel}</span>
                        </div>
                        {urgency.isUrgent && (
                          <span className="text-[10px] text-stone-500 dark:text-slate-400 leading-tight line-clamp-1">
                            {urgency.primaryReason}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Description */}
                    <div className="col-span-3">
                      <span
                        className={`font-semibold text-xs block leading-snug ${
                          task.status === 'completed'
                            ? 'line-through text-stone-400 dark:text-slate-500 font-medium'
                            : 'text-stone-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.description && (
                        <span className="text-[11px] text-stone-500 dark:text-slate-400 block line-clamp-1 mt-0.5 font-normal">
                          {task.description}
                        </span>
                      )}
                      <span className="text-[10px] text-stone-400 lg:hidden mt-1 block">
                        Category: {task.category}
                      </span>
                    </div>

                    {/* Assigned Advisor */}
                    <div className="col-span-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => {
                            if (urgency.advisor && onSelectAdvisor) {
                              onSelectAdvisor(urgency.advisor, urgency.advisorType);
                            }
                          }}
                          className="flex items-center gap-1 text-stone-800 dark:text-slate-200 hover:text-[var(--brand-primary)] font-semibold text-xs text-left cursor-pointer group/adv truncate max-w-[140px]"
                        >
                          <User className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
                          <span className="group-hover/adv:underline truncate">{task.assignedAdvisorName}</span>
                          <span className="text-[10px] font-mono text-stone-400 dark:text-slate-500 shrink-0">
                            · {task.team === 'stationed' ? 'ST' : 'VT'}
                          </span>
                        </button>
                        {urgency.advisorKpi > 0 && (
                          <span
                            className={`text-[9px] font-mono font-semibold tabular-nums px-1.5 py-0.5 rounded border shrink-0 ${
                              urgency.advisorKpi < 75
                                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                : urgency.advisorKpi < 85
                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            }`}
                          >
                            {urgency.advisorKpi}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Priority */}
                    <div className="col-span-1">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase inline-block ${
                          task.priority === 'urgent'
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : task.priority === 'high'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            : 'bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-700 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.08]'
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    {/* Due Date & Proximity */}
                    <div className="col-span-1 font-mono tabular-nums text-[11px]">
                      <span className="text-stone-800 dark:text-slate-200 block text-xs">{task.dueDate}</span>
                      <span
                        className={`text-[10px] font-semibold block ${
                          urgency.daysDiff < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : urgency.daysDiff === 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        {urgency.dueText}
                      </span>
                    </div>

                    {/* Workflow / Status Controls */}
                    <div className="col-span-1">
                      <div className="flex items-center gap-1">
                        <select
                          value={task.status}
                          onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as any)}
                          className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-[11px] text-stone-800 dark:text-slate-200 rounded-lg px-2 py-1 font-semibold focus:outline-none cursor-pointer hover:border-stone-300 dark:hover:border-white/20 focus:border-[var(--brand-primary)] transition-colors"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="review">Review</option>
                          <option value="completed">Done</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onUpdateTaskStatus(task.id, getNextStatus(task.status))}
                          aria-label={task.status === 'completed' ? `Reopen task ${task.title}` : `Advance ${task.title} to ${getStatusLabel(getNextStatus(task.status))}`}
                          className="p-1 bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-white/[0.06] text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white rounded-lg border border-stone-200/80 dark:border-white/[0.08] transition-colors cursor-pointer shrink-0"
                          title={task.status === 'completed' ? 'Reopen to To Do' : `Advance to ${getStatusLabel(getNextStatus(task.status))}`}
                        >
                          {task.status === 'completed' ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="col-span-1 text-center flex justify-center">
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete task ${task.title}`}
                        className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredTasks.length === 0 && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-12 text-center bg-white dark:bg-[#131720] border border-dashed border-stone-200/80 dark:border-white/[0.08] rounded-2xl flex flex-col items-center justify-center gap-3 text-stone-500 dark:text-slate-400 text-xs"
              >
                <EditorialIllustration variant="tasks" size="md" />
                <p className="font-semibold text-stone-800 dark:text-slate-200">No tasks found matching current filters</p>
                <p className="text-stone-400 dark:text-slate-500 text-[11px]">Try switching status tabs or resetting urgency filters</p>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* NEW TASK MODAL */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Assign New Task"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between mb-4 border-b border-stone-200/80 dark:border-white/[0.08] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] text-[var(--brand-primary)] rounded-xl">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-white">Assign New Task</h3>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Set operational goals for advisors</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close new task modal"
                  className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
                <div>
                  <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Task Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Complete 150 Reach Calls Sprint"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2.5 text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--brand-primary)] font-medium"
                  />
                </div>

                <div>
                  <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Specific goals or guidelines..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2.5 text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--brand-primary)] font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Target Team</label>
                    <select
                      value={team}
                      onChange={(e) => setTeam(e.target.value as TeamType)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2.5 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer font-medium"
                    >
                      <option value="stationed">Stationed Team</option>
                      <option value="virtual">Virtual Team</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Assigned Advisor</label>
                    <select
                      value={assignedAdvisorId}
                      onChange={(e) => setAssignedAdvisorId(e.target.value)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2.5 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer font-medium"
                    >
                      <option value="">Select Advisor</option>
                      {team === 'stationed'
                        ? stationedAdvisors.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.advisorName} ({getNumericKpi(a.totalKpiScore)}% KPI)
                            </option>
                          ))
                        : virtualAdvisors.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.advisorName} ({getNumericKpi(a.overallKpi)}% KPI)
                            </option>
                          ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer font-medium"
                    >
                      <option value="Calling Push">Calling Push</option>
                      <option value="Exam Preparation">Exam Prep</option>
                      <option value="CE Audit">CE Audit</option>
                      <option value="Briefing">Briefing</option>
                      <option value="Sales Closing">Sales Closing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer font-medium"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-700 dark:text-slate-300 font-semibold mb-1">Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-lg p-2 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[var(--brand-primary)] cursor-pointer font-medium"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-stone-200/80 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-white/[0.06] text-stone-700 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.08] font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-900 font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
