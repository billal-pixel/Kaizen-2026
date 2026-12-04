import React, { useState, useEffect, useMemo } from 'react';
import { TimeLog, TeamType, StationedAdvisor, VirtualAdvisor } from '../types';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Clock, 
  Calendar, 
  User, 
  Coffee, 
  PhoneCall, 
  Users, 
  Briefcase, 
  Trash2 
} from 'lucide-react';
import { EditorialIllustration } from './EditorialIllustration';

interface TimeTrackerProps {
  logs: TimeLog[];
  stationedAdvisors: StationedAdvisor[];
  virtualAdvisors: VirtualAdvisor[];
  onAddLog: (log: TimeLog) => void;
  onDeleteLog: (id: string) => void;
}

export const TimeTracker: React.FC<TimeTrackerProps> = ({
  logs,
  stationedAdvisors,
  virtualAdvisors,
  onAddLog,
  onDeleteLog,
}) => {
  // Timer State
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [activeType, setActiveType] = useState<TimeLog['type']>('talktime');
  const [activeTeam, setActiveTeam] = useState<TeamType>('stationed');
  const [selectedAdvisorId, setSelectedAdvisorId] = useState('');
  const [logNotes, setLogNotes] = useState('');

  useEffect(() => {
    let interval: any = null;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatSeconds = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSaveTimerLog = () => {
    if (seconds === 0) return;

    let advisorName = 'Unassigned';
    if (activeTeam === 'stationed') {
      const found = stationedAdvisors.find((a) => a.id === selectedAdvisorId);
      if (found) advisorName = found.advisorName;
    } else {
      const found = virtualAdvisors.find((a) => a.id === selectedAdvisorId);
      if (found) advisorName = found.advisorName;
    }

    const newLog: TimeLog = {
      id: `log-${Date.now()}`,
      advisorId: selectedAdvisorId,
      advisorName,
      team: activeTeam,
      type: activeType,
      durationSeconds: seconds,
      notes: logNotes || `${activeType.toUpperCase()} session logged`,
      timestamp: new Date().toLocaleString(),
    };

    onAddLog(newLog);
    setIsRunning(false);
    setSeconds(0);
    setLogNotes('');
  };

  const activitySummary = useMemo(() => {
    const totals: Record<TimeLog['type'], number> = {
      talktime: 0,
      break: 0,
      meeting: 0,
      mgt: 0,
    };
    logs.forEach((l) => {
      if (totals[l.type] !== undefined) {
        totals[l.type] += l.durationSeconds;
      }
    });
    const totalAll = Object.values(totals).reduce((a, b) => a + b, 0);
    return { totals, totalAll };
  }, [logs]);

  return (
    <div className="space-y-6">
      {/* Live Operational Stopwatch Card */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-4">
              <EditorialIllustration
                variant="timer"
                size="sm"
                className="hidden sm:block shrink-0"
              />
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Operational Time Tracker</span>
                </div>
                <h2 className="card-title text-xl sm:text-2xl font-bold text-stone-900 dark:text-white tracking-tight mt-1">
                  Live Activity & Break Timer
                </h2>
                <p className="subtext text-xs text-stone-500 dark:text-slate-400 mt-1 max-w-xl font-medium">
                  Log exact talktime, break durations, management (MGT) tasks, and team briefings to calculate precise daily average operational times.
                </p>
              </div>
            </div>

            {/* Timer Type Selector Buttons */}
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveType('talktime')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeType === 'talktime'
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-[#181D28] text-stone-700 dark:text-slate-300 hover:bg-stone-200/80 dark:hover:bg-[#1f2634] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Talktime</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveType('break')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeType === 'break'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-[#181D28] text-stone-700 dark:text-slate-300 hover:bg-stone-200/80 dark:hover:bg-[#1f2634] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                <span>Break Time</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveType('meeting')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeType === 'meeting'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-[#181D28] text-stone-700 dark:text-slate-300 hover:bg-stone-200/80 dark:hover:bg-[#1f2634] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Meeting</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveType('mgt')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeType === 'mgt'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-[#181D28] text-stone-700 dark:text-slate-300 hover:bg-stone-200/80 dark:hover:bg-[#1f2634] border border-stone-200/80 dark:border-white/[0.08]'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Management (MGT)</span>
              </button>
            </div>
          </div>

          {/* Stopwatch Display */}
          <div className="kpi-card metric-box bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col items-center justify-center min-w-[280px] shadow-2xs relative">
            {isRunning && (
              <span className="absolute top-3 right-3 flex h-2 w-2 rounded-full bg-[var(--brand-primary)]" title="Timer running" />
            )}
            <span className="metric-value text-4xl sm:text-5xl font-mono font-bold tabular-nums tracking-wider text-stone-900 dark:text-white">
              {formatSeconds(seconds)}
            </span>
            <span className="text-[11px] font-medium tracking-wide text-stone-500 dark:text-slate-400 mt-2 flex items-center gap-1.5">
              Active Session · <strong className="text-[var(--brand-primary)] font-semibold">{activeType.toUpperCase()}</strong>
            </span>

            <div className="flex items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => setIsRunning(!isRunning)}
                className={`px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-all active:scale-95 cursor-pointer shadow-xs ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-600 text-white'
                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                }`}
              >
                {isRunning ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                <span>{isRunning ? 'Pause Timer' : 'Start Timer'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRunning(false);
                  setSeconds(0);
                }}
                aria-label="Reset timer"
                className="p-2.5 bg-white dark:bg-[#181D28] text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-[#1f2634] border border-stone-200/80 dark:border-white/[0.08] rounded-xl transition-all active:scale-95 cursor-pointer shadow-2xs"
                title="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 mt-3">
              {[
                { label: '+15m', add: 900 },
                { label: '+30m', add: 1800 },
                { label: '+1h', add: 3600 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSeconds((prev) => prev + preset.add)}
                  className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-white dark:bg-[#181D28] hover:bg-[var(--brand-soft-bg)] text-stone-600 dark:text-slate-300 hover:text-[var(--brand-primary)] border border-stone-200/80 dark:border-white/[0.08] transition-colors cursor-pointer"
                  title={`Add ${preset.label} to timer`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Advisor & Notes Assignment Bar */}
        <div className="mt-6 pt-5 border-t border-stone-200/80 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="label-text block text-stone-700 dark:text-slate-300 font-semibold mb-1">Target Team</label>
            <select
              value={activeTeam}
              onChange={(e) => {
                setActiveTeam(e.target.value as TeamType);
                setSelectedAdvisorId('');
              }}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-xs text-stone-900 dark:text-slate-100 font-medium focus:outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-ring)] transition-all cursor-pointer"
            >
              <option value="stationed">Stationed Team</option>
              <option value="virtual">Virtual Team</option>
            </select>
          </div>

          <div>
            <label className="label-text block text-stone-700 dark:text-slate-300 font-semibold mb-1">Select Advisor</label>
            <select
              value={selectedAdvisorId}
              onChange={(e) => setSelectedAdvisorId(e.target.value)}
              className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-xs text-stone-900 dark:text-slate-100 font-medium focus:outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-ring)] transition-all cursor-pointer"
            >
              <option value="">Select Advisor Name</option>
              {activeTeam === 'stationed'
                ? stationedAdvisors.map((a) => (
                    <option key={a.id} value={a.id}>{a.advisorName}</option>
                  ))
                : virtualAdvisors.map((a) => (
                    <option key={a.id} value={a.id}>{a.advisorName}</option>
                  ))}
            </select>
          </div>

          <div>
            <label className="label-text block text-stone-700 dark:text-slate-300 font-semibold mb-1">Session Notes</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="e.g. Outbound call block 1 (Enter to log)"
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && seconds > 0) {
                    e.preventDefault();
                    handleSaveTimerLog();
                  }
                }}
                className="w-full bg-[#FAF9F6] dark:bg-[#0F131B] border border-stone-200/80 dark:border-white/[0.08] rounded-xl p-2.5 text-xs text-stone-900 dark:text-slate-100 font-medium placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-ring)] transition-all"
              />
              <button
                type="button"
                onClick={handleSaveTimerLog}
                disabled={seconds === 0}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-xl text-xs whitespace-nowrap shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                Log Session
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Time Tracking History Log Table */}
      <div className="main-card container-box bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 bg-[#FAF9F6] dark:bg-[#181D28] border-b border-stone-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h3 className="card-title font-semibold text-stone-900 dark:text-white text-xs uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--brand-primary)]" />
            <span>Activity Logs & Operational Records ({logs.length})</span>
          </h3>
          {logs.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono tabular-nums text-stone-500 dark:text-slate-400">
              <span>
                Talk <strong className="text-sky-600 dark:text-sky-400 font-semibold">{formatSeconds(activitySummary.totals.talktime)}</strong>
              </span>
              <span aria-hidden="true" className="text-stone-300 dark:text-white/15">·</span>
              <span>
                Break <strong className="text-amber-600 dark:text-amber-400 font-semibold">{formatSeconds(activitySummary.totals.break)}</strong>
              </span>
              <span aria-hidden="true" className="text-stone-300 dark:text-white/15">·</span>
              <span>
                Meet <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{formatSeconds(activitySummary.totals.meeting)}</strong>
              </span>
              <span aria-hidden="true" className="text-stone-300 dark:text-white/15">·</span>
              <span>
                MGT <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">{formatSeconds(activitySummary.totals.mgt)}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] dark:bg-[#181D28] text-stone-500 dark:text-slate-400 border-b border-stone-200/80 dark:border-white/[0.08] uppercase tracking-wider font-semibold text-[11px]">
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Advisor</th>
                <th className="p-3.5">Team</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5 text-right">Duration</th>
                <th className="p-3.5">Notes</th>
                <th className="p-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 dark:divide-white/[0.06] text-stone-800 dark:text-slate-200 font-medium">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-stone-400 dark:text-slate-500 font-medium">
                    <div className="flex flex-col items-center justify-center gap-3.5">
                      <EditorialIllustration variant="timer" size="md" />
                      <p className="text-xs text-stone-500 dark:text-slate-400 font-medium">
                        No activity logs recorded yet. Use the timer above to log operational sessions.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50/90 dark:hover:bg-[#181D28]/60 transition-colors">
                    <td className="p-3.5 text-stone-500 dark:text-slate-400 font-mono text-[11px] font-medium">{log.timestamp}</td>
                    <td className="p-3.5 font-semibold text-stone-900 dark:text-slate-100">{log.advisorName}</td>
                    <td className="p-3.5 uppercase text-indigo-600 dark:text-indigo-400 font-semibold text-[11px]">{log.team}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-md font-semibold text-[10px] uppercase border ${
                        log.type === 'talktime'
                          ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/60'
                          : log.type === 'break'
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60'
                          : log.type === 'meeting'
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/60'
                          : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
                      }`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-mono tabular-nums font-bold text-stone-900 dark:text-white">
                      {formatSeconds(log.durationSeconds)}
                    </td>
                    <td className="p-3.5 text-stone-600 dark:text-slate-300 font-medium">{log.notes}</td>
                    <td className="p-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        aria-label={`Delete activity log for ${log.advisorName}`}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title="Delete Log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
