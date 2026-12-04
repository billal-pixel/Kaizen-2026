import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StationedAdvisor } from '../types';
import { getNumericKpi, formatKpiDisplay } from '../utils/sheetParser';
import { evaluateAdvisorKpiAlert, getStoredAlertThreshold } from '../utils/kpiAlertSystem';
import { AnimatedCounter } from './AnimatedCounter';
import { AdvisorKpiSparkline } from './AdvisorKpiSparkline';
import { EditorialIllustration } from './EditorialIllustration';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Edit2, 
  Trash2, 
  Plus, 
  Download, 
  Award, 
  PhoneCall, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  TrendingUp, 
  Briefcase,
  FileSpreadsheet,
  Globe,
  Link2,
  ExternalLink,
  LayoutGrid,
  Table as TableIcon,
  ChevronRight,
  User,
  Activity,
  Zap,
  Sparkles,
  ShieldAlert,
  AlertTriangle
} from 'lucide-react';

interface StationedTeamViewProps {
  advisors: StationedAdvisor[];
  onUpdateAdvisor: (updated: StationedAdvisor) => void;
  onDeleteAdvisor: (id: string) => void;
  onAddAdvisor: () => void;
  onSelectAdvisor: (advisor: StationedAdvisor) => void;
  onOpenSheetSync?: () => void;
  onRestoreDefaultAdvisors?: () => void;
}

// Framer Motion variants for subtle staggered loading & entry effects
const statContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
};

const statCardVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.96,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 22,
      mass: 0.6,
    },
  },
};

const tableBodyVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.025,
      delayChildren: 0.02,
    },
  },
};

const tableRowVariants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 340,
      damping: 28,
      mass: 0.6,
    },
  },
};

const cardGridVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.06,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

const advisorCardVariants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.96,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 23,
      mass: 0.7,
    },
  },
};

export const StationedTeamView: React.FC<StationedTeamViewProps> = ({
  advisors,
  onUpdateAdvisor,
  onDeleteAdvisor,
  onAddAdvisor,
  onSelectAdvisor,
  onOpenSheetSync,
  onRestoreDefaultAdvisors,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [subTeamFilter, setSubTeamFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof StationedAdvisor>('finalSalesData');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(() => {
    return (localStorage.getItem('kaizen_stationed_view_mode') as 'table' | 'cards') || 'table';
  });

  const handleSetViewMode = (mode: 'table' | 'cards') => {
    setViewMode(mode);
    try {
      localStorage.setItem('kaizen_stationed_view_mode', mode);
    } catch {
      // ignore
    }
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<StationedAdvisor>>({});

  useEffect(() => {
    if (!editingId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingId(null);
        setEditForm({});
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingId]);

  // Filter & Sort logic
  const filteredAdvisors = useMemo(() => {
    return advisors
      .filter((advisor) => {
        const query = searchTerm.toLowerCase();
        const matchesSearch = advisor.advisorName.toLowerCase().includes(query) || (advisor.employeeId && advisor.employeeId.toLowerCase().includes(query));
        
        let matchesGrade = true;
        if (gradeFilter === 'alert') {
          const alertStatus = evaluateAdvisorKpiAlert(
            advisor.id || advisor.advisorName,
            advisor.advisorName,
            advisor.totalKpiScore,
            'stationed',
            advisor.kpiGrade,
            advisor.finalSalesData,
            advisor.avgExamMark
          );
          matchesGrade = alertStatus.isTriggered;
        } else if (gradeFilter !== 'all') {
          matchesGrade = advisor.kpiGrade === gradeFilter;
        }

        let matchesSubTeam = true;
        if (subTeamFilter !== 'all') {
          matchesSubTeam = (advisor.subTeam || '').toLowerCase() === subTeamFilter.toLowerCase();
        }
        
        return matchesSearch && matchesGrade && matchesSubTeam;
      })
      .sort((a, b) => {
        if (sortField === 'totalKpiScore') {
          const numA = getNumericKpi(a.totalKpiScore);
          const numB = getNumericKpi(b.totalKpiScore);
          return sortOrder === 'asc' ? numA - numB : numB - numA;
        }
        const valA = a[sortField];
        const valB = b[sortField];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortOrder === 'asc' ? valA - valB : valB - valA;
        }
        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return 0;
      });
  }, [advisors, searchTerm, gradeFilter, subTeamFilter, sortField, sortOrder]);

  const handleSort = (field: keyof StationedAdvisor) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Employee ID', 'Advisor Name', 'TL Team', 'Advisor Designation', 'Lead ID', 
      'Avg Reach', 'Avg Talktime', 'QA Score', 'Avg Exam Mark', 'Avg Briefing Mark', 
      'Final Sales Data', 'Total KPI Score', 'KPI Grade', 'AVG Break', 'AVG MGT', 'AVG Meeting'
    ];

    const rows = filteredAdvisors.map(a => [
      a.employeeId || '',
      `"${a.advisorName.replace(/"/g, '""')}"`,
      `"${a.tlTeam || 'Billal'}"`,
      `"${a.advisorDesignation || 'Trainee Advisor'}"`,
      `"${a.leadId || ''}"`,
      a.avgReach,
      `"${a.avgTalktime}"`,
      `"${typeof a.qaScore === 'number' ? `${a.qaScore}%` : (a.qaScore || '83%')}"`,
      `"${a.avgExamMark}"`,
      `"${a.avgBriefingMark}"`,
      a.finalSalesData,
      a.totalKpiScore,
      a.kpiGrade,
      `"${a.avgBreak}"`,
      `"${a.avgMgt}"`,
      `"${a.avgMeeting}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Kaizen_Stationed_Advisors_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStartEdit = (advisor: StationedAdvisor) => {
    setEditingId(advisor.id);
    setEditForm({ ...advisor });
  };

  const handleSaveEdit = () => {
    if (editingId && editForm) {
      const kpiScore = editForm.totalKpiScore ?? 0;
      let calculatedGrade: StationedAdvisor['kpiGrade'] = 'C';
      if (kpiScore >= 80) calculatedGrade = 'A';
      else if (kpiScore >= 70) calculatedGrade = 'B';
      else if (kpiScore >= 60) calculatedGrade = 'C';
      else if (kpiScore >= 50) calculatedGrade = 'D';
      else calculatedGrade = 'PIP';

      onUpdateAdvisor({
        ...(editForm as StationedAdvisor),
        kpiGrade: calculatedGrade,
      });
      setEditingId(null);
      setEditForm({});
    }
  };

  // Quick stats calculations
  const totalSales = useMemo(() => advisors.reduce((sum, a) => sum + (a.finalSalesData || 0), 0), [advisors]);
  const avgKpiScore = useMemo(() => {
    if (advisors.length === 0) return 0;
    return advisors.reduce((sum, a) => sum + getNumericKpi(a.totalKpiScore), 0) / advisors.length;
  }, [advisors]);
  const avgReachCount = useMemo(() => {
    if (advisors.length === 0) return 0;
    return Math.round(advisors.reduce((sum, a) => sum + (a.avgReach || 0), 0) / advisors.length);
  }, [advisors]);
  const avgQaScore = useMemo(() => {
    if (advisors.length === 0) return 0;
    const scores = advisors.map(a => {
      if (typeof a.qaScore === 'number') return a.qaScore;
      if (typeof a.qaScore === 'string') {
        const parsed = parseFloat(a.qaScore.replace(/[^0-9.]/g, ''));
        return isNaN(parsed) ? 83 : parsed;
      }
      return 83;
    });
    return Math.round((scores.reduce((sum, s) => sum + s, 0) / advisors.length) * 10) / 10;
  }, [advisors]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-xs relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4 min-w-0">
            <EditorialIllustration
              variant="team"
              size="sm"
              className="hidden sm:block shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                <span className="font-semibold text-[var(--brand-primary)] uppercase tracking-wider">
                  Stationed Team
                </span>
                <span className="text-stone-300 dark:text-slate-600">·</span>
                <span className="subtext font-mono tabular-nums">Total Members: {advisors.length}</span>
              </div>
              <h2 className="card-title text-xl sm:text-2xl font-bold text-stone-900 dark:text-white tracking-tight mt-1">
                Station Advisors Performance Hub
              </h2>
              <p className="subtext text-xs text-stone-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Tracking on-site call reach, talktime, quality assurance (QA) evaluations, exam & briefing scores, management time, and sales contributions.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="https://docs.google.com/document/d/1jaGIrl5ewYbilQj38ZIqf6Cz6AVeQedGyDeuWP7lK7Q/edit?tab=t.0"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-200 font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer group"
            >
              <Link2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Station Group Joining Link</span>
              <ExternalLink className="w-3 h-3 text-stone-400 dark:text-slate-500" />
            </a>

            <a
              href="https://sites.google.com/view/10msmirpur/home"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-200 font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer group"
            >
              <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>10MS Mirpur Portal</span>
              <ExternalLink className="w-3 h-3 text-stone-400 dark:text-slate-500" />
            </a>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <motion.div 
          variants={statContainerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-6"
        >
          <motion.div 
            variants={statCardVariants}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 sm:p-5 flex items-center gap-3.5 min-w-0 transition-colors"
          >
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#0F131B] text-sky-600 dark:text-sky-400 border border-stone-200/80 dark:border-white/[0.08] shrink-0 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center space-y-0.5">
              <p className="label-text text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider leading-tight truncate">Stationed Sales</p>
              <p className="metric-value text-base sm:text-lg font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight leading-tight truncate">
                <AnimatedCounter value={totalSales} prefix="৳" />
              </p>
            </div>
          </motion.div>

          <motion.div 
            variants={statCardVariants}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 sm:p-5 flex items-center gap-3.5 min-w-0 transition-colors"
          >
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#0F131B] text-emerald-600 dark:text-emerald-400 border border-stone-200/80 dark:border-white/[0.08] shrink-0 flex items-center justify-center">
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center space-y-0.5">
              <p className="label-text text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider leading-tight truncate">Avg KPI Score</p>
              <p className="metric-value text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums tracking-tight leading-tight truncate">
                <AnimatedCounter value={avgKpiScore} decimals={1} suffix="%" />
              </p>
            </div>
          </motion.div>

          <motion.div 
            variants={statCardVariants}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 sm:p-5 flex items-center gap-3.5 min-w-0 transition-colors"
          >
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#0F131B] text-stone-600 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.08] shrink-0 flex items-center justify-center">
              <PhoneCall className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center space-y-0.5">
              <p className="label-text text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider leading-tight truncate">Avg Reach / Advisor</p>
              <p className="metric-value text-base sm:text-lg font-bold text-stone-900 dark:text-white font-mono tabular-nums tracking-tight leading-tight truncate">
                <AnimatedCounter value={avgReachCount} />
              </p>
            </div>
          </motion.div>

          <motion.div 
            variants={statCardVariants}
            className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-4 sm:p-5 flex items-center gap-3.5 min-w-0 transition-colors"
          >
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#0F131B] text-emerald-600 dark:text-emerald-400 border border-stone-200/80 dark:border-white/[0.08] shrink-0 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-center space-y-0.5">
              <p className="label-text text-[11px] text-stone-500 dark:text-slate-400 font-semibold uppercase tracking-wider leading-tight truncate">Avg QA Score</p>
              <p className="metric-value text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums tracking-tight leading-tight truncate">
                <AnimatedCounter value={avgQaScore} decimals={1} suffix="%" />
              </p>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Filter & Control Bar */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-2xs min-w-0">
        <div className="relative w-full sm:w-80 min-w-0">
          <Search className="w-4 h-4 text-stone-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search station advisor name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl pl-10 pr-8 py-2 text-xs text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--brand-primary)] transition-colors font-medium"
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-slate-200 text-xs font-bold cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto justify-start sm:justify-end min-w-0">
          {/* Table / Cards View Mode Toggle */}
          <div className="flex items-center bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-1 shrink-0">
            <button
              onClick={() => handleSetViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs border border-stone-200/80 dark:border-white/[0.08]'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white border border-transparent'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => handleSetViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#181D28] text-stone-900 dark:text-white shadow-2xs border border-stone-200/80 dark:border-white/[0.08]'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white border border-transparent'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
          </div>

          <span className="text-xs text-stone-500 dark:text-slate-400 font-medium whitespace-nowrap shrink-0 tabular-nums">
            Showing <strong className="text-stone-900 dark:text-white font-mono font-semibold">{filteredAdvisors.length}</strong> of {advisors.length}
          </span>
          
          <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-400 bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] px-3 py-2 rounded-xl shrink-0">
            <Filter className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
            <span className="shrink-0 font-medium">Sub-Team:</span>
            <select
              value={subTeamFilter}
              onChange={(e) => setSubTeamFilter(e.target.value)}
              className="bg-transparent text-stone-900 dark:text-white font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">All Sub-Teams</option>
              <option value="Star" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Star</option>
              <option value="Elite" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Elite</option>
              <option value="Newbie" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Newbie</option>
              <option value="Achiever" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Achiever</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-400 bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] px-3 py-2 rounded-xl shrink-0">
            <Filter className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
            <span className="shrink-0 font-medium">Grade:</span>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="bg-transparent text-stone-900 dark:text-white font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">All Grades</option>
              <option value="alert" className="bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-semibold">At-Risk (3x Drop Alert)</option>
              <option value="A" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">A (80%+)</option>
              <option value="B" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">B (70-79%)</option>
              <option value="C" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">C (60-69%)</option>
              <option value="D" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">D (50-59%)</option>
              <option value="PIP" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">PIP (&lt;50%)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-400 bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] px-3 py-2 rounded-xl shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
            <span className="shrink-0 font-medium">Sort:</span>
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as keyof StationedAdvisor)}
              className="bg-transparent text-stone-900 dark:text-white font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="totalKpiScore" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Total KPI Score</option>
              <option value="finalSalesData" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Final Sales</option>
              <option value="qaScore" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">QA Score</option>
              <option value="avgReach" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Avg Reach</option>
              <option value="kpiGrade" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">KPI Grade</option>
              <option value="advisorName" className="bg-white dark:bg-[#131720] text-stone-900 dark:text-slate-200">Advisor Name</option>
            </select>
            <button
              type="button"
              aria-label={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              className="ml-1 p-1 hover:bg-stone-200/60 dark:hover:bg-white/[0.08] rounded text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={handleExportCsv}
            className="bg-[#FAF9F6] dark:bg-[#0F131B] hover:bg-stone-100 dark:hover:bg-[#181D28] text-stone-700 dark:text-slate-200 border border-stone-200/80 dark:border-white/[0.08] font-semibold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title="Export Stationed Advisors data to CSV file"
          >
            <Download className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400 shrink-0" />
            <span className="hidden xs:inline">Export</span>
          </button>

          {(searchTerm || gradeFilter !== 'all' || subTeamFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setGradeFilter('all');
                setSubTeamFilter('all');
              }}
              className="px-2.5 py-2 rounded-xl border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0F131B] text-xs font-semibold text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              title="Reset search and filters"
            >
              Reset
            </button>
          )}

          <button
            onClick={onAddAdvisor}
            className="bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-900 font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            title="Add New Advisor"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
            <span>Add Advisor</span>
          </button>
        </div>
      </div>

      {/* Main Content Area: Table vs Cards */}
      <AnimatePresence mode="wait">
        {viewMode === 'table' ? (
          <motion.div
            key="stationed-table"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl overflow-hidden shadow-xs"
          >
            <div className="overflow-x-auto max-w-full">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="bg-[#FAF9F6] dark:bg-[#181D28] text-stone-600 dark:text-slate-300 border-b border-stone-200/80 dark:border-white/[0.08] font-semibold uppercase tracking-wider sticky top-0 z-10 text-[11px]">
                    <th className="sticky left-0 z-20 bg-[#FAF9F6] dark:bg-[#181D28] p-3.5 text-stone-900 dark:text-white min-w-[180px] border-r border-stone-200/70 dark:border-white/[0.08]">
                      <button onClick={() => handleSort('advisorName')} className="flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">
                        <span>Station Advisor</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="p-3.5 text-right min-w-[90px]">
                      <button onClick={() => handleSort('avgReach')} className="flex items-center gap-1 justify-end hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">
                        <span>Avg Reach</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="p-3.5 text-right min-w-[100px]">Avg Talktime</th>
                    <th className="p-3.5 text-right min-w-[85px]">
                      <button onClick={() => handleSort('qaScore' as any)} className="flex items-center gap-1 justify-end hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer" title="Quality Assurance Score">
                        <span>QA Score</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="p-3.5 text-right min-w-[95px]">Exam Mark</th>
                    <th className="p-3.5 text-right min-w-[95px]">Briefing Mark</th>
                    <th className="p-3.5 text-right min-w-[120px]">
                      <button onClick={() => handleSort('finalSalesData')} className="flex items-center gap-1 justify-end hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">
                        <span>Final Sales</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="p-3.5 text-right min-w-[130px]">
                      <button onClick={() => handleSort('totalKpiScore')} className="flex items-center gap-1 justify-end hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">
                        <span>Total KPI %</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </button>
                    </th>
                    <th className="p-3.5 text-center min-w-[90px]">KPI Grade</th>
                    <th className="p-3.5 text-right min-w-[90px]">AVG Break</th>
                    <th className="p-3.5 text-right min-w-[90px]">AVG MGT</th>
                    <th className="p-3.5 text-right min-w-[90px]">AVG Meeting</th>
                    <th className="p-3.5 text-center min-w-[90px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/70 dark:divide-white/[0.06] text-stone-700 dark:text-slate-300">
                  {filteredAdvisors.length === 0 ? (
                    <tr>
                      <td colSpan={13} className="py-14 px-4 text-center">
                        <div className="max-w-md mx-auto flex flex-col items-center justify-center">
                          <EditorialIllustration variant={advisors.length === 0 ? 'team' : 'empty'} size="md" className="mb-4" />
                          <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                            {advisors.length === 0 ? "Station Data Empty or Not Loaded" : "No Station Advisors Found"}
                          </h4>
                          <p className="text-xs text-stone-500 dark:text-slate-400 mt-1 max-w-sm">
                            {advisors.length === 0
                              ? "No stationed advisors found in local cache. Click below to restore the live 12 Station Advisors or sync from Google Sheet."
                              : searchTerm 
                              ? `No advisors match your search query "${searchTerm}".`
                              : subTeamFilter !== 'all'
                              ? `No advisors match the sub-team filter "${subTeamFilter}".`
                              : 'No advisors match the current grade filter.'}
                          </p>
                          {advisors.length === 0 ? (
                            <div className="flex items-center gap-2 mt-4">
                              {onRestoreDefaultAdvisors && (
                                <button
                                  type="button"
                                  onClick={onRestoreDefaultAdvisors}
                                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                                >
                                  Restore Live Station Team (12 Advisors)
                                </button>
                              )}
                              {onOpenSheetSync && (
                                <button
                                  type="button"
                                  onClick={onOpenSheetSync}
                                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                                >
                                  Sync Sheet
                                </button>
                              )}
                            </div>
                          ) : (searchTerm || gradeFilter !== 'all' || subTeamFilter !== 'all') ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSearchTerm('');
                                setGradeFilter('all');
                                setSubTeamFilter('all');
                              }}
                              className="mt-3.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-300 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                            >
                              Reset Search & Filters
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredAdvisors.map((advisor, index) => {
                      const isEditing = editingId === advisor.id;
                      const kpiNum = getNumericKpi(advisor.totalKpiScore);

                      if (isEditing) {
                        return (
                          <tr key={advisor.id} className="bg-[var(--brand-soft-bg)] ring-1 ring-inset ring-[var(--brand-ring)]">
                            <td className="sticky left-0 z-10 p-2 bg-white dark:bg-[#131720] border-r border-stone-200/70 dark:border-white/[0.08]">
                              <input
                                type="text"
                                value={editForm.advisorName ?? ''}
                                onChange={(e) => setEditForm({ ...editForm, advisorName: e.target.value })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-[var(--brand-primary)] rounded px-2 py-1 w-full font-semibold"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                value={editForm.avgReach ?? 0}
                                onChange={(e) => setEditForm({ ...editForm, avgReach: Number(e.target.value) })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={editForm.avgTalktime ?? ''}
                                onChange={(e) => setEditForm({ ...editForm, avgTalktime: e.target.value })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={editForm.qaScore ?? '83%'}
                                onChange={(e) => setEditForm({ ...editForm, qaScore: e.target.value })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                value={editForm.avgExamMark ?? 0}
                                onChange={(e) => setEditForm({ ...editForm, avgExamMark: Number(e.target.value) })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                value={editForm.avgBriefingMark ?? 0}
                                onChange={(e) => setEditForm({ ...editForm, avgBriefingMark: Number(e.target.value) })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                value={editForm.finalSalesData ?? 0}
                                onChange={(e) => setEditForm({ ...editForm, finalSalesData: Number(e.target.value) })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                step="0.1"
                                value={editForm.totalKpiScore ?? 0}
                                onChange={(e) => setEditForm({ ...editForm, totalKpiScore: Number(e.target.value) })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-emerald-600 dark:text-emerald-400 rounded px-2 py-1 w-full text-right font-mono font-semibold"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <span className="text-[11px] text-stone-400 font-semibold">Auto</span>
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={editForm.avgBreak ?? ''}
                                onChange={(e) => setEditForm({ ...editForm, avgBreak: e.target.value })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={editForm.avgMgt ?? ''}
                                onChange={(e) => setEditForm({ ...editForm, avgMgt: e.target.value })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={editForm.avgMeeting ?? ''}
                                onChange={(e) => setEditForm({ ...editForm, avgMeeting: e.target.value })}
                                className="bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] text-xs text-stone-800 dark:text-slate-200 rounded px-2 py-1 w-full text-right font-mono"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={handleSaveEdit}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-2 py-1 rounded text-[10px] cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingId(null)}
                                  className="bg-stone-200 dark:bg-white/[0.08] text-stone-700 dark:text-slate-300 px-2 py-1 rounded text-[10px] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      const alertStatus = evaluateAdvisorKpiAlert(
                        advisor.id || advisor.advisorName,
                        advisor.advisorName,
                        advisor.totalKpiScore,
                        'stationed',
                        advisor.kpiGrade,
                        advisor.finalSalesData,
                        advisor.avgExamMark
                      );

                      return (
                        <motion.tr 
                          key={advisor.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.3) }}
                          className={`transition-colors group cursor-pointer ${
                            alertStatus.isTriggered
                              ? 'bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100/70 dark:hover:bg-rose-950/45'
                              : 'hover:bg-[#FAF9F6] dark:hover:bg-[#181D28]'
                          }`}
                          onClick={() => onSelectAdvisor(advisor)}
                        >
                          <td className={`sticky left-0 z-10 p-3.5 font-medium text-stone-900 dark:text-slate-100 border-r border-stone-200/70 dark:border-white/[0.08] transition-colors ${
                            alertStatus.isTriggered
                              ? 'bg-rose-50 dark:bg-[#221218] group-hover:bg-rose-100 dark:group-hover:bg-[#2B161E]'
                              : 'bg-white dark:bg-[#131720] group-hover:bg-[#FAF9F6] dark:group-hover:bg-[#181D28]'
                          }`}>
                            <div className="text-left flex flex-col">
                              <span className={`font-semibold transition-colors flex items-center gap-1.5 ${
                                alertStatus.isTriggered ? 'text-rose-700 dark:text-rose-200 group-hover:text-rose-800 dark:group-hover:text-rose-100' : 'group-hover:text-[var(--brand-primary)]'
                              }`}>
                                {alertStatus.isTriggered && (
                                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" title="KPI alert: Dropped below threshold for 3 consecutive updates" />
                                )}
                                {advisor.advisorName}
                                <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[var(--brand-primary)] shrink-0" />
                              </span>
                              <span className="text-[10px] text-stone-500 dark:text-slate-400 font-mono flex items-center gap-1.5 flex-wrap mt-0.5">
                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${alertStatus.isTriggered ? 'bg-rose-500' : 'bg-[var(--brand-primary)]'}`} />
                                <span className="font-semibold text-stone-700 dark:text-slate-300">{advisor.employeeId || 'TE-ID'}</span>
                                {advisor.subTeam && (
                                  <>
                                    <span>·</span>
                                    <span className="text-stone-700 dark:text-slate-300 font-medium">{advisor.subTeam}</span>
                                  </>
                                )}
                                <span>·</span>
                                <span>{advisor.advisorDesignation || advisor.designation || 'Trainee Advisor'}</span>
                                <span>·</span>
                                <span>TL: {advisor.tlTeam || advisor.teamLead || 'Billal'}</span>
                                {alertStatus.isTriggered && (
                                  <span className="text-[9px] font-semibold text-rose-700 dark:text-rose-400 bg-rose-100 dark:bg-rose-950 px-1 rounded border border-rose-300 dark:border-rose-800/60">
                                    3x Alert
                                  </span>
                                )}
                              </span>
                            </div>
                          </td>
                          <td className="p-3.5 text-right font-semibold text-sky-600 dark:text-sky-400 font-mono">{advisor.avgReach}</td>
                          <td className="p-3.5 text-right text-stone-600 dark:text-slate-300 font-mono text-[11px]">{advisor.avgTalktime}</td>
                          <td className="p-3.5 text-right font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                            {typeof advisor.qaScore === 'number' ? `${advisor.qaScore}%` : (advisor.qaScore || '83%')}
                          </td>
                          <td className="p-3.5 text-right font-medium text-stone-800 dark:text-slate-200 font-mono">{advisor.avgExamMark}</td>
                          <td className="p-3.5 text-right font-medium text-stone-800 dark:text-slate-200 font-mono">{advisor.avgBriefingMark}</td>
                          <td className="p-3.5 text-right font-bold text-stone-900 dark:text-white font-mono">৳{advisor.finalSalesData.toLocaleString('en-BD')}</td>
                          <td className="p-3.5 text-right">
                            <div className="flex flex-col items-end">
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono">{formatKpiDisplay(advisor.totalKpiScore)}</span>
                              <div className="w-16 h-1 bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden mt-1">
                                <div 
                                  className={`h-full rounded-full ${
                                    kpiNum >= 80 ? 'bg-emerald-500' : kpiNum >= 70 ? 'bg-sky-500' : kpiNum >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`} 
                                  style={{ width: `${Math.min(kpiNum, 100)}%` }} 
                                />
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-md font-bold text-[11px] font-mono border ${
                              advisor.kpiGrade === 'A'
                                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                                : advisor.kpiGrade === 'B'
                                ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30'
                                : advisor.kpiGrade === 'C'
                                ? 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30'
                                : advisor.kpiGrade === 'D'
                                ? 'bg-orange-50 dark:bg-orange-950/80 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/60'
                                : 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
                            }`}>
                              {advisor.kpiGrade}
                            </span>
                          </td>
                          <td className="p-3.5 text-right text-stone-500 dark:text-slate-400 font-mono text-[11px]">{advisor.avgBreak}</td>
                          <td className="p-3.5 text-right text-stone-500 dark:text-slate-400 font-mono text-[11px]">{advisor.avgMgt}</td>
                          <td className="p-3.5 text-right text-stone-500 dark:text-slate-400 font-mono text-[11px]">{advisor.avgMeeting}</td>
                          <td className="p-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100">
                              <button
                                type="button"
                                aria-label={`Edit ${advisor.advisorName}`}
                                onClick={() => handleStartEdit(advisor)}
                                className="p-1.5 hover:bg-stone-100 dark:hover:bg-white/[0.08] text-stone-500 hover:text-[var(--brand-primary)] dark:text-slate-400 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                                title="Edit Record"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${advisor.advisorName}`}
                                onClick={() => onDeleteAdvisor(advisor.id)}
                                className="p-1.5 hover:bg-stone-100 dark:hover:bg-white/[0.08] text-stone-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                                title="Delete Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : filteredAdvisors.length === 0 ? (
          <div className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-14 text-center shadow-xs">
            <div className="max-w-md mx-auto flex flex-col items-center justify-center">
              <EditorialIllustration variant={advisors.length === 0 ? 'team' : 'empty'} size="md" className="mb-4" />
              <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                {advisors.length === 0 ? "Station Data Empty or Not Loaded" : "No Station Advisors Found"}
              </h4>
              <p className="text-xs text-stone-500 dark:text-slate-400 mt-1 max-w-sm">
                {advisors.length === 0
                  ? "No stationed advisors found in local cache. Click below to restore the live 12 Station Advisors or sync from Google Sheet."
                  : searchTerm 
                  ? `No advisors match your search query "${searchTerm}".`
                  : subTeamFilter !== 'all'
                  ? `No advisors match the sub-team filter "${subTeamFilter}".`
                  : 'No advisors match the current grade filter.'}
              </p>
              {advisors.length === 0 ? (
                <div className="flex items-center gap-2 mt-4">
                  {onRestoreDefaultAdvisors && (
                    <button
                      type="button"
                      onClick={onRestoreDefaultAdvisors}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                    >
                      Restore Live Station Team (12 Advisors)
                    </button>
                  )}
                  {onOpenSheetSync && (
                    <button
                      type="button"
                      onClick={onOpenSheetSync}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Sync Sheet
                    </button>
                  )}
                </div>
              ) : (searchTerm || gradeFilter !== 'all' || subTeamFilter !== 'all') ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setGradeFilter('all');
                    setSubTeamFilter('all');
                  }}
                  className="mt-3.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-300 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Reset Search & Filters
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          /* Cards / Grid View */
          <motion.div
            key="stationed-cards"
            variants={cardGridVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filteredAdvisors.map((advisor, index) => {
                const isEditing = editingId === advisor.id;
                const kpiNum = getNumericKpi(advisor.totalKpiScore);
                const alertStatus = evaluateAdvisorKpiAlert(
                  advisor.id || advisor.advisorName,
                  advisor.advisorName,
                  advisor.totalKpiScore,
                  'stationed',
                  advisor.kpiGrade,
                  advisor.finalSalesData,
                  advisor.avgExamMark
                );

                if (isEditing) {
                  return (
                    <motion.div
                      layout
                      key={`edit-${advisor.id}`}
                      initial={{ opacity: 0.85, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{
                        layout: { type: 'spring', stiffness: 280, damping: 26, mass: 0.75 },
                      }}
                      className="rounded-2xl p-5 shadow-lg bg-white dark:bg-[#131720] border border-[var(--brand-primary)] ring-1 ring-[var(--brand-ring)] flex flex-col justify-between space-y-3.5 z-20"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/[0.08] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[var(--brand-primary)]" />
                          <span className="text-xs font-bold uppercase text-[var(--brand-primary)] tracking-wider">Quick Edit Advisor</span>
                        </div>
                        <span className="text-[10px] font-mono text-stone-400 dark:text-slate-500">ID: {advisor.employeeId || 'TE-ID'}</span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="text-[10px] uppercase font-semibold text-stone-500 dark:text-slate-400 block mb-1">Advisor Name</label>
                          <input
                            type="text"
                            value={editForm.advisorName ?? ''}
                            onChange={(e) => setEditForm({ ...editForm, advisorName: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0F131B] font-semibold text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[var(--brand-primary)] text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-semibold text-[var(--brand-primary)] block mb-1">Total KPI Score (%)</label>
                            <input
                              type="number"
                              step="0.1"
                              value={editForm.totalKpiScore !== undefined ? getNumericKpi(editForm.totalKpiScore) : ''}
                              onChange={(e) => setEditForm({ ...editForm, totalKpiScore: Number(e.target.value) })}
                              className="w-full px-2 py-1 rounded-lg border border-[var(--brand-primary)] bg-[#FAF9F6] dark:bg-[#0F131B] font-mono font-bold text-[var(--brand-primary)] focus:outline-none text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] uppercase font-semibold text-stone-500 dark:text-slate-400 block mb-1">Final Sales (৳)</label>
                            <input
                              type="number"
                              value={editForm.finalSalesData ?? 0}
                              onChange={(e) => setEditForm({ ...editForm, finalSalesData: Number(e.target.value) })}
                              className="w-full px-2 py-1 rounded-lg border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0F131B] font-mono font-semibold text-stone-900 dark:text-slate-100 focus:outline-none text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-semibold text-stone-500 dark:text-slate-400 block mb-1">Avg Reach (/day)</label>
                            <input
                              type="number"
                              value={editForm.avgReach ?? 0}
                              onChange={(e) => setEditForm({ ...editForm, avgReach: Number(e.target.value) })}
                              className="w-full px-2 py-1 rounded-lg border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0F131B] font-mono text-stone-800 dark:text-slate-200 focus:outline-none text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] uppercase font-semibold text-stone-500 dark:text-slate-400 block mb-1">Exam Mark (%)</label>
                            <input
                              type="number"
                              value={editForm.avgExamMark ?? 0}
                              onChange={(e) => setEditForm({ ...editForm, avgExamMark: Number(e.target.value) })}
                              className="w-full px-2 py-1 rounded-lg border border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0F131B] font-mono text-stone-800 dark:text-slate-200 focus:outline-none text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200/80 dark:border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => { setEditingId(null); setEditForm({}); }}
                          className="px-3 py-1.5 rounded-lg border border-stone-200/80 dark:border-white/[0.08] text-xs font-semibold text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-200 text-white dark:text-stone-900 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Save & Reorder</span>
                        </button>
                      </div>
                    </motion.div>
                  );
                }

                return (
                  <motion.div
                    layout
                    key={advisor.id}
                    variants={advisorCardVariants}
                    transition={{
                      layout: {
                        type: 'spring',
                        stiffness: 280,
                        damping: 26,
                        mass: 0.75,
                      },
                      opacity: { duration: 0.2 },
                      scale: { duration: 0.2 },
                    }}
                    onClick={() => onSelectAdvisor(advisor)}
                    className={`rounded-2xl p-5 shadow-2xs relative overflow-hidden group cursor-pointer flex flex-col justify-between transition-colors ${
                      alertStatus.isTriggered
                        ? 'bg-rose-50/60 dark:bg-rose-950/20 border border-rose-300 dark:border-rose-500/60 ring-1 ring-rose-500/15'
                        : 'bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                            alertStatus.isTriggered
                              ? 'bg-rose-100 dark:bg-rose-500/20 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
                              : 'bg-[#FAF9F6] dark:bg-[#181D28] border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-200'
                          }`}>
                            {alertStatus.isTriggered ? (
                              <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                            ) : (
                              advisor.advisorName.charAt(0)
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-mono font-semibold text-stone-400 dark:text-slate-500 shrink-0 tabular-nums">
                                #{index + 1}
                              </span>
                              <h4 className={`font-semibold text-sm transition-colors truncate ${
                                alertStatus.isTriggered ? 'text-rose-800 dark:text-rose-100' : 'text-stone-900 dark:text-white group-hover:text-[var(--brand-primary)]'
                              }`}>
                                {advisor.advisorName}
                              </h4>
                            </div>
                            <p className="text-[11px] text-stone-500 dark:text-slate-400 font-mono truncate mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span>{advisor.employeeId || 'TE-ID'}</span>
                              {advisor.subTeam && (
                                <>
                                  <span>·</span>
                                  <span className="text-stone-700 dark:text-slate-300 font-medium">{advisor.subTeam}</span>
                                </>
                              )}
                              <span>·</span>
                              <span>TL: {advisor.tlTeam || advisor.teamLead || 'Billal'}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className={`px-2.5 py-1 rounded-lg font-bold text-xs font-mono shrink-0 border ${
                            advisor.kpiGrade === 'A'
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/40'
                              : advisor.kpiGrade === 'B'
                              ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/40'
                              : advisor.kpiGrade === 'C'
                              ? 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/40'
                              : 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/80'
                          }`}>
                            Grade {advisor.kpiGrade}
                          </span>
                          {alertStatus.isTriggered && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-900/80 text-rose-700 dark:text-rose-200 text-[9px] font-bold font-mono border border-rose-300 dark:border-rose-700/80">
                              3x Alert
                            </span>
                          )}
                        </div>
                      </div>

                      {/* KPI & Sales Highlight */}
                      <div className="grid grid-cols-2 gap-2.5 pt-2 tabular-nums">
                        <div className="bg-[#FAF9F6] dark:bg-[#181D28] p-3 rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
                          <span className="text-[10px] text-stone-500 dark:text-slate-400 font-semibold uppercase block">Final Sales</span>
                          <span className="text-base font-bold text-stone-900 dark:text-white font-mono mt-0.5 block">
                            ৳{advisor.finalSalesData.toLocaleString('en-BD')}
                          </span>
                        </div>
                        <div className="bg-[#FAF9F6] dark:bg-[#181D28] p-3 rounded-xl border border-stone-200/80 dark:border-white/[0.08]">
                          <span className="text-[10px] text-stone-500 dark:text-slate-400 font-semibold uppercase block">Total KPI</span>
                          <div className="flex items-baseline gap-1.5 mt-0.5">
                            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                              {formatKpiDisplay(advisor.totalKpiScore)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 30-Day Weekly KPI Performance Sparkline */}
                      <AdvisorKpiSparkline
                        advisorId={advisor.id || advisor.advisorName}
                        kpiScore={advisor.totalKpiScore}
                        grade={advisor.kpiGrade}
                        sales={advisor.finalSalesData}
                        examMark={advisor.avgExamMark}
                        teamType="stationed"
                      />

                      {/* Secondary Stats: Operational Metrics & Breakdown */}
                      <div className="space-y-2 pt-1 transition-all duration-200 tabular-nums">
                        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                          <div className="bg-[#FAF9F6] dark:bg-[#0F131B] p-2 rounded-lg border border-stone-200/80 dark:border-white/[0.08]" title="Accurate Average Daily Reach Calls">
                            <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase block font-semibold">Avg Reach</span>
                            <span className="font-semibold text-sky-600 dark:text-sky-400 font-mono">{advisor.avgReach} <span className="text-[9px] font-normal text-stone-400">/day</span></span>
                          </div>
                          <div className="bg-[#FAF9F6] dark:bg-[#0F131B] p-2 rounded-lg border border-stone-200/80 dark:border-white/[0.08]">
                            <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase block font-semibold">Talktime</span>
                            <span className="font-semibold text-stone-800 dark:text-slate-200 font-mono">{advisor.avgTalktime || '0m'}</span>
                          </div>
                          <div className="bg-[#FAF9F6] dark:bg-[#0F131B] p-2 rounded-lg border border-stone-200/80 dark:border-white/[0.08]">
                            <span className="text-[10px] text-stone-500 dark:text-slate-400 uppercase block font-semibold">QA Score</span>
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                              {typeof advisor.qaScore === 'number' ? `${advisor.qaScore}%` : (advisor.qaScore || '83%')}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <div className="py-1 px-1.5 rounded-md bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-700 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.08] font-mono">
                            <span className="text-[9px] uppercase block text-stone-400 dark:text-slate-500">Exam</span>
                            <span className="font-semibold">{advisor.avgExamMark}%</span>
                          </div>
                          <div className="py-1 px-1.5 rounded-md bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-700 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.08] font-mono">
                            <span className="text-[9px] uppercase block text-stone-400 dark:text-slate-500">Briefing</span>
                            <span className="font-semibold">{advisor.avgBriefingMark}%</span>
                          </div>
                          <div className="py-1 px-1.5 rounded-md bg-[#FAF9F6] dark:bg-[#0F131B] text-stone-700 dark:text-slate-300 border border-stone-200/80 dark:border-white/[0.08] font-mono">
                            <span className="text-[9px] uppercase block text-stone-400 dark:text-slate-500">Duties</span>
                            <span className="font-semibold">{advisor.dutyCount || 6} shifts</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-stone-200/80 dark:border-white/[0.08] text-xs">
                      <span className="text-[11px] text-stone-500 dark:text-slate-400 group-hover:text-[var(--brand-primary)] transition-colors flex items-center gap-1 font-semibold">
                        View Full Dossier <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          aria-label={`Edit ${advisor.advisorName}`}
                          onClick={() => handleStartEdit(advisor)}
                          className="p-1.5 hover:bg-stone-100 dark:hover:bg-white/[0.08] text-stone-500 hover:text-[var(--brand-primary)] dark:text-slate-400 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                          title="Edit Record"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${advisor.advisorName}`}
                          onClick={() => onDeleteAdvisor(advisor.id)}
                          className="p-1.5 hover:bg-stone-100 dark:hover:bg-white/[0.08] text-stone-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
