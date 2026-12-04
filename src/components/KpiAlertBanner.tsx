import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ChevronRight, 
  Sliders, 
  Users, 
  Layers, 
  ArrowDownRight, 
  CheckCircle2, 
  X, 
  TrendingDown, 
  BellRing,
  Info,
  RotateCcw
} from 'lucide-react';
import { KpiAlertStatus, setStoredAlertThreshold } from '../utils/kpiAlertSystem';

interface KpiAlertBannerProps {
  alerts: KpiAlertStatus[];
  currentThreshold: number;
  onThresholdChange: (newThreshold: number) => void;
  onSelectAdvisor: (advisorId: string, teamType: 'stationed' | 'virtual') => void;
  filterActive: boolean;
  onToggleFilterAtRisk: () => void;
  className?: string;
}

export const KpiAlertBanner: React.FC<KpiAlertBannerProps> = ({
  alerts,
  currentThreshold,
  onThresholdChange,
  onSelectAdvisor,
  filterActive,
  onToggleFilterAtRisk,
  className = '',
}) => {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [tempThreshold, setTempThreshold] = useState<number>(currentThreshold);

  if (alerts.length === 0 && !isConfigOpen) {
    return (
      <div className={`bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-3 shadow-2xs ${className}`}>
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-stone-900 dark:text-slate-100">All Advisors Performing Above Threshold</span>
              <span className="text-[11px] font-medium text-stone-500 dark:text-slate-400 font-mono tabular-nums">
                · Threshold {currentThreshold}% (3 consecutive updates)
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">No advisors currently have 3 consecutive updates below the alert threshold.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setTempThreshold(currentThreshold);
            setIsConfigOpen(true);
          }}
          className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-[#FAF9F6] hover:bg-stone-100 border border-stone-200/80 dark:text-slate-300 dark:hover:text-white dark:bg-[#181D28] dark:hover:bg-[#1f2634] dark:border-white/[0.08] px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Sliders className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400" />
          <span>Configure Alerts</span>
        </button>
      </div>
    );
  }

  if (isDismissed) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsDismissed(false)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 dark:text-rose-400 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 dark:border-rose-800/60 px-3 py-1 rounded-lg transition-all cursor-pointer shadow-2xs"
        >
          <BellRing className="w-3.5 h-3.5" />
          <span>Show KPI Alerts ({alerts.length})</span>
        </button>
      </div>
    );
  }

  const handleSaveThreshold = (val: number) => {
    setStoredAlertThreshold(val);
    onThresholdChange(val);
    setIsConfigOpen(false);
  };

  return (
    <div className={`relative bg-gradient-to-r from-rose-50/80 via-white to-rose-50/60 dark:from-[#1A1318] dark:via-[#131720] dark:to-[#131720] border border-rose-200/90 dark:border-rose-500/40 rounded-2xl p-4 sm:p-5 shadow-xs overflow-hidden transition-all ${className}`}>
      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rose-200/70 dark:border-rose-500/20">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 bg-rose-100/90 border border-rose-200 text-rose-600 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-400 rounded-xl shrink-0 relative">
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-rose-950 dark:text-rose-100 text-sm sm:text-base tracking-tight flex items-center gap-1.5">
                  Automated Performance Alert
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-500/40 text-[10px] font-mono font-bold">
                  {alerts.length} Advisor{alerts.length > 1 ? 's' : ''} Flagged
                </span>
                <span className="text-[11px] font-mono font-medium text-rose-700 dark:text-rose-300/80">
                  · Threshold &lt;{currentThreshold}% for 3 consecutive updates
                </span>
              </div>
              <p className="text-xs text-rose-800/85 dark:text-rose-200/80 mt-0.5">
                System detected 3 consecutive milestone updates below the benchmark threshold. Immediate management intervention recommended.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {/* Filter Toggle */}
            <button
              type="button"
              onClick={onToggleFilterAtRisk}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filterActive
                  ? 'bg-rose-600 text-white shadow-xs border border-rose-500'
                  : 'bg-rose-100/90 hover:bg-rose-200/70 text-rose-900 border border-rose-200 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 dark:text-rose-100 dark:border-rose-500/30'
              }`}
              title="Toggle to show only alerted advisors across the dashboard"
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${filterActive ? 'text-amber-200' : 'text-amber-600 dark:text-amber-300'}`} />
              <span>{filterActive ? 'Showing At-Risk (Active)' : 'Filter At-Risk Only'}</span>
            </button>

            {/* Threshold Config Gear */}
            <button
              type="button"
              onClick={() => {
                setTempThreshold(currentThreshold);
                setIsConfigOpen(!isConfigOpen);
              }}
              className="p-1.5 rounded-xl bg-white hover:bg-stone-50 text-stone-600 hover:text-stone-900 border border-stone-200/80 dark:bg-[#181D28] dark:hover:bg-[#1f2634] dark:text-slate-300 dark:hover:text-white dark:border-white/[0.08] transition-colors cursor-pointer"
              title="Configure Alert Threshold Settings"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Dismiss Button */}
            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              className="p-1.5 rounded-xl bg-white hover:bg-stone-50 text-stone-500 hover:text-stone-900 border border-stone-200/80 dark:bg-[#181D28] dark:hover:bg-[#1f2634] dark:text-slate-400 dark:hover:text-slate-200 dark:border-white/[0.08] transition-colors cursor-pointer"
              title="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Configuration Drawer (if open) */}
        <AnimatePresence>
          {isConfigOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white dark:bg-[#0F131B] border border-rose-200/80 dark:border-rose-500/30 rounded-xl p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900 dark:text-slate-200">
                  <Sliders className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  <span>Alert Threshold Settings</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsConfigOpen(false)}
                  className="text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-200 text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-600 dark:text-slate-300 font-medium">Trigger Alert when KPI &lt;</span>
                  <div className="flex items-center gap-1">
                    {[60, 65, 70, 75, 80].map((val) => (
                      <button
                        key={`thresh-opt-${val}`}
                        type="button"
                        onClick={() => handleSaveThreshold(val)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                          currentThreshold === val
                            ? 'bg-rose-600 text-white shadow-2xs'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 border border-stone-200/80 dark:bg-[#181D28] dark:text-slate-300 dark:hover:bg-[#1f2634] dark:border-white/[0.08]'
                        }`}
                      >
                        {val}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] text-stone-500 dark:text-slate-400 flex items-center gap-1">
                  <Info className="w-3 h-3 text-sky-600 dark:text-cyan-400" />
                  <span>Rule: Triggers in red if 3 consecutive weekly updates drop below threshold.</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flagged Advisor Micro-Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-0.5">
          {alerts.map((alert) => (
            <button
              type="button"
              key={`alert-advisor-${alert.advisorId}`}
              onClick={() => onSelectAdvisor(alert.advisorId, alert.teamType)}
              className="w-full text-left bg-white hover:bg-rose-50/40 dark:bg-[#0F131B] dark:hover:bg-[#181D28] border border-rose-200/90 hover:border-rose-400 dark:border-rose-500/30 dark:hover:border-rose-500/60 rounded-xl p-3 shadow-2xs flex items-center justify-between gap-3 cursor-pointer group transition-all tabular-nums"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-rose-100 border border-rose-200 text-rose-700 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300 flex items-center justify-center font-bold text-xs shrink-0">
                  {alert.advisorName.charAt(0)}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-stone-900 group-hover:text-rose-700 dark:text-slate-100 dark:group-hover:text-rose-200 transition-colors truncate">
                      {alert.advisorName}
                    </span>
                    <span className="text-[10px] font-medium text-stone-500 dark:text-slate-400 capitalize shrink-0">
                      · {alert.teamType}
                    </span>
                  </div>

                  {/* Consecutive Trend Trajectory */}
                  <div className="flex items-center gap-1 text-[10px] font-mono text-rose-600 dark:text-rose-300/90 mt-0.5">
                    <TrendingDown className="w-3 h-3 text-rose-500 dark:text-rose-400 shrink-0" />
                    <span className="truncate">
                      {alert.recentScores.slice(-3).map((s) => `${s}%`).join(' → ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 text-right">
                <div className="flex flex-col items-end">
                  <span className="text-[9px] font-semibold text-rose-600 dark:text-rose-400 uppercase font-mono">Current KPI</span>
                  <span className="text-xs font-bold text-rose-800 bg-rose-100 border border-rose-200 dark:text-rose-200 dark:bg-rose-950/70 dark:border-rose-500/40 px-1.5 py-0.5 rounded font-mono">
                    {alert.currentKpi}%
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-rose-500 dark:text-rose-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
