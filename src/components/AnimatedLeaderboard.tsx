import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Crown, ChevronRight } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface LeaderboardItem {
  id?: string;
  name: string;
  designation?: string;
  team: 'Stationed' | 'Virtual';
  sales: number;
  kpiDisplay: string;
  kpiNum?: number;
  grade: string;
  raw: any;
}

interface AnimatedLeaderboardProps {
  leaderboard: LeaderboardItem[];
  leaderboardFilter: 'combined' | 'stationed' | 'virtual';
  setLeaderboardFilter: (filter: 'combined' | 'stationed' | 'virtual') => void;
  stationedCount: number;
  virtualCount: number;
  totalCount: number;
  onSelectAdvisor: (advisor: any, type: 'stationed' | 'virtual') => void;
}

export const AnimatedLeaderboard: React.FC<AnimatedLeaderboardProps> = ({
  leaderboard,
  leaderboardFilter,
  setLeaderboardFilter,
  stationedCount,
  virtualCount,
  totalCount,
  onSelectAdvisor,
}) => {
  const topSales = leaderboard.length > 0 ? Math.max(...leaderboard.map((i) => i.sales)) : 1;

  return (
    <div className="main-card rounded-2xl p-6 sm:p-7 space-y-5 flex flex-col justify-between transition-colors">
      {/* Header & Clean Segmented Filter */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-white truncate">
                Top Advisors Leaderboard
              </h3>
              <p className="text-xs text-stone-500 dark:text-slate-400 truncate">
                Merit rankings by sales revenue
              </p>
            </div>
          </div>

          <span className="text-[11px] font-mono text-stone-500 dark:text-slate-400 shrink-0">
            Top 5
          </span>
        </div>

        {/* Clean Recessed Filter Well */}
        <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#0F131B] p-1 rounded-lg border border-stone-200/80 dark:border-white/[0.06] w-full">
          {(['combined', 'stationed', 'virtual'] as const).map((tabKey) => {
            const isActive = leaderboardFilter === tabKey;
            const label = tabKey === 'combined' ? 'All' : tabKey === 'stationed' ? 'Stationed' : 'Virtual';
            const count = tabKey === 'combined' ? totalCount : tabKey === 'stationed' ? stationedCount : virtualCount;

            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => setLeaderboardFilter(tabKey)}
                className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                  isActive
                    ? 'bg-white dark:bg-[#1E2433] text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <span>{label}</span>
                <span className="text-[10px] font-mono tabular-nums opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Serene Leaderboard Rows */}
      <div className="space-y-2 flex-1 flex flex-col justify-between">
        {leaderboard.length === 0 ? (
          <div className="text-xs text-stone-500 dark:text-slate-400 text-center py-8">
            No advisors found in this division.
          </div>
        ) : (
          <div className="space-y-2 flex-1 flex flex-col justify-between">
            {leaderboard.map((item, idx) => {
              const relativeFillPct =
                topSales > 0 ? Math.min(100, Math.max(8, Math.round((item.sales / topSales) * 100))) : 100;
              const isChampion = idx === 0;
              const itemKey = `${item.team}-${item.name}-${idx}`;

              return (
                <motion.div
                  key={itemKey}
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => onSelectAdvisor(item.raw, item.team.toLowerCase() as any)}
                  className={`p-3 rounded-xl border flex flex-col justify-between gap-2 cursor-pointer transition-colors group/item ${
                    isChampion
                      ? 'bg-amber-50/40 dark:bg-amber-500/[0.06] border-amber-300/70 dark:border-amber-500/30 hover:border-amber-400 dark:hover:border-amber-400/50'
                      : 'bg-[#FAF9F6] dark:bg-[#181D28]/70 border-stone-200/80 dark:border-white/[0.07] hover:border-stone-300 dark:hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold flex items-center justify-center shrink-0 ${
                          isChampion
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/10 text-stone-600 dark:text-slate-300'
                        }`}
                      >
                        {isChampion ? <Crown className="w-3.5 h-3.5" /> : idx + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-zinc-900 dark:text-white text-xs sm:text-sm group-hover/item:text-[var(--brand-primary)] transition-colors truncate">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                          <span>{item.team}</span>
                          <span className="mx-1.5 text-stone-300 dark:text-slate-600" aria-hidden="true">·</span>
                          <span className="font-mono">{item.kpiDisplay} KPI</span>
                          <span className="mx-1.5 text-stone-300 dark:text-slate-600" aria-hidden="true">·</span>
                          <span className="font-mono">Grade {item.grade}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white font-mono tabular-nums whitespace-nowrap">
                        ৳
                        <AnimatedCounter
                          value={item.sales}
                          duration={700}
                          formatter={(val) => Math.round(val).toLocaleString('en-BD')}
                        />
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-stone-400 opacity-0 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 transition-all" />
                    </div>
                  </div>

                  {/* Clean Relative Progress Meter */}
                  <div className="w-full bg-stone-200/70 dark:bg-white/[0.06] h-1 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${relativeFillPct}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        isChampion
                          ? 'bg-amber-500'
                          : item.team === 'Stationed'
                            ? 'bg-[var(--brand-primary)]'
                            : 'bg-rose-500'
                      }`}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
