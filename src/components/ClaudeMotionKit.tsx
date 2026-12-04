import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronRight,
  RotateCw,
  PhoneCall,
  CheckCircle2,
  Flag,
  Flame,
  Swords,
  Target,
  CheckSquare,
  Headphones,
  Sparkles,
} from 'lucide-react';
import { playClickChime, playWheelSpinSound, playVictoryChord } from '../utils/soundFx';

/* -------------------------------------------------------------------------- */
/* 1. KaizenBotMascot — Expressive Pixel-Studio Companion                     */
/* -------------------------------------------------------------------------- */
interface KaizenBotMascotProps {
  size?: number;
  className?: string;
  mood?: 'happy' | 'cheering' | 'focused';
  onClick?: () => void;
  title?: string;
}

export const KaizenBotMascot: React.FC<KaizenBotMascotProps> = ({
  size = 48,
  className = '',
  mood = 'happy',
  onClick,
  title = 'Kaizen Companion',
}) => {
  const [hopCount, setHopCount] = useState(0);

  const handleClick = () => {
    setHopCount((c) => c + 1);
    playClickChime();
    onClick?.();
  };

  return (
    <motion.div
      key={hopCount}
      animate={
        hopCount > 0
          ? { y: [0, -12, 0, -5, 0], rotate: [0, -8, 8, -3, 0] }
          : undefined
      }
      whileHover={{ scale: 1.07 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick ? handleClick : () => setHopCount((c) => c + 1)}
      title={title}
      className={`inline-flex items-center justify-center select-none cursor-pointer ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-kaizen-float drop-shadow-[0_4px_12px_rgba(124,107,255,0.38)]"
        aria-hidden="true"
      >
        <ellipse cx="32" cy="59" rx="15" ry="3" fill="#000000" fillOpacity="0.26" />

        {/* Antenna + glowing orb */}
        <line x1="32" y1="15" x2="32" y2="7" stroke="#A78BFA" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="32" cy="6" r="4" fill="#FBBF24" className="animate-kaizen-twinkle" />

        {/* Side ear pods */}
        <rect x="9" y="25" width="5.5" height="14" rx="2.5" fill="#22D3EE" />
        <rect x="49.5" y="25" width="5.5" height="14" rx="2.5" fill="#22D3EE" />

        {/* Head shell */}
        <rect
          x="14"
          y="15"
          width="36"
          height="28"
          rx="8"
          fill="#2B266B"
          stroke="#818CF8"
          strokeWidth="2.2"
        />

        {/* Deep visor */}
        <rect x="19" y="20" width="26" height="16" rx="4.5" fill="#0A091E" />

        {/* Blinking glowing eyes */}
        <g className="animate-kaizen-blink">
          {mood === 'cheering' ? (
            <>
              <path d="M23.5 28.5 Q26.5 24 29.5 28.5" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M34.5 28.5 Q37.5 24 40.5 28.5" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" />
            </>
          ) : (
            <>
              <rect x="23.5" y="24" width="4.5" height="7" rx="2" fill="#38BDF8" />
              <rect x="36" y="24" width="4.5" height="7" rx="2" fill="#38BDF8" />
            </>
          )}
        </g>

        {/* Warm smile */}
        <path
          d="M27.5 32.8 Q32 35.5 36.5 32.8"
          stroke="#FBBF24"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Body & core badge */}
        <rect x="20" y="44" width="24" height="11.5" rx="4" fill="#6366F1" stroke="#A5B4FC" strokeWidth="1.5" />
        <circle cx="32" cy="49.8" r="2.6" fill="#FBBF24" />
      </svg>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. HeroHorizonScene — Vivid Twilight Night Cityscape + Gold Sun Arc        */
/* -------------------------------------------------------------------------- */
export const HeroHorizonScene: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-full opacity-35 dark:opacity-100"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="kaizenSkyBackdrop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14103B" />
            <stop offset="55%" stopColor="#1E1856" />
            <stop offset="100%" stopColor="#0E0B29" />
          </linearGradient>
          <radialGradient id="goldSunAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Deep midnight twilight sky (dark mode rich backdrop) */}
        <rect width="1200" height="320" fill="url(#kaizenSkyBackdrop)" className="hidden dark:block" />

        {/* Gold orbital arc & glowing sun orb */}
        <path
          d="M 850 280 Q 1005 45 1170 155"
          fill="none"
          stroke="#FBBF24"
          strokeOpacity="0.42"
          strokeWidth="2"
          strokeDasharray="5 7"
          className="animate-kaizen-dash"
        />
        <circle cx="1012" cy="112" r="46" fill="url(#goldSunAura)" />
        <circle cx="1012" cy="112" r="14" fill="#FBBF24" className="animate-kaizen-twinkle" />
        <text
          x="1012"
          y="142"
          textAnchor="middle"
          className="fill-amber-300/85 font-mono text-[10px] font-semibold"
        >
          Peak hours: 4–6 PM
        </text>

        {/* Bright twinkling starfield */}
        {[
          { x: 90, y: 38, delay: '0s', r: 1.8, c: '#E0E7FF' },
          { x: 215, y: 66, delay: '0.6s', r: 2.2, c: '#FBBF24' },
          { x: 340, y: 28, delay: '1.3s', r: 1.6, c: '#38BDF8' },
          { x: 470, y: 54, delay: '0.3s', r: 2.0, c: '#FFFFFF' },
          { x: 590, y: 32, delay: '1.7s', r: 1.7, c: '#A78BFA' },
          { x: 720, y: 48, delay: '0.9s', r: 2.3, c: '#FBBF24' },
          { x: 830, y: 26, delay: '1.5s', r: 1.6, c: '#38BDF8' },
          { x: 930, y: 52, delay: '0.4s', r: 1.9, c: '#FFFFFF' },
          { x: 1120, y: 36, delay: '1.1s', r: 2.1, c: '#FBBF24' },
          { x: 1165, y: 74, delay: '1.8s', r: 1.5, c: '#34D399' },
        ].map((star, idx) => (
          <circle
            key={idx}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill={star.c}
            className="animate-kaizen-twinkle"
            style={{ animationDelay: star.delay }}
          />
        ))}

        {/* Back layer twilight buildings */}
        <g fill="#1D1852" stroke="#312A7B" strokeWidth="1">
          <rect x="20" y="235" width="54" height="85" />
          <rect x="82" y="205" width="66" height="115" />
          <rect x="160" y="228" width="52" height="92" />
          <rect x="225" y="188" width="70" height="132" />
          <rect x="310" y="218" width="58" height="102" />
          <rect x="380" y="196" width="68" height="124" />
          <rect x="462" y="226" width="54" height="94" />
          <rect x="530" y="182" width="74" height="138" />
          <rect x="618" y="214" width="60" height="106" />
          <rect x="692" y="190" width="68" height="130" />
          <rect x="774" y="218" width="56" height="102" />
          <rect x="844" y="178" width="74" height="142" />
          <rect x="932" y="206" width="62" height="114" />
          <rect x="1008" y="184" width="72" height="136" />
          <rect x="1094" y="212" width="66" height="108" />
        </g>

        {/* Foreground skyline blocks */}
        <g fill="#262068" stroke="#423999" strokeWidth="1">
          <rect x="52" y="255" width="46" height="65" />
          <rect x="195" y="242" width="54" height="78" />
          <rect x="348" y="248" width="50" height="72" />
          <rect x="502" y="238" width="58" height="82" />
          <rect x="658" y="246" width="52" height="74" />
          <rect x="812" y="235" width="60" height="85" />
          <rect x="974" y="244" width="56" height="76" />
          <rect x="1130" y="248" width="54" height="72" />
        </g>

        {/* Crisp colorful pixel studio windows */}
        <g>
          {[
            { x: 96, y: 220, c: '#FBBF24', d: '0.2s' },
            { x: 114, y: 236, c: '#38BDF8', d: '1.1s' },
            { x: 242, y: 204, c: '#FBBF24', d: '0.5s' },
            { x: 262, y: 222, c: '#FB7185', d: '1.4s' },
            { x: 398, y: 212, c: '#38BDF8', d: '0.8s' },
            { x: 416, y: 230, c: '#A78BFA', d: '1.9s' },
            { x: 548, y: 200, c: '#FBBF24', d: '0.3s' },
            { x: 568, y: 218, c: '#34D399', d: '1.3s' },
            { x: 708, y: 208, c: '#38BDF8', d: '0.7s' },
            { x: 726, y: 228, c: '#FBBF24', d: '1.6s' },
            { x: 862, y: 194, c: '#FBBF24', d: '0.4s' },
            { x: 882, y: 212, c: '#38BDF8', d: '1.2s' },
            { x: 862, y: 230, c: '#FB7185', d: '1.7s' },
            { x: 1026, y: 200, c: '#34D399', d: '0.9s' },
            { x: 1046, y: 218, c: '#FBBF24', d: '1.5s' },
            { x: 1110, y: 226, c: '#A78BFA', d: '0.6s' },
            { x: 212, y: 258, c: '#FBBF24', d: '1.0s' },
            { x: 518, y: 254, c: '#38BDF8', d: '0.2s' },
            { x: 828, y: 252, c: '#FBBF24', d: '1.4s' },
            { x: 990, y: 260, c: '#34D399', d: '0.7s' },
          ].map((w, i) => (
            <rect
              key={i}
              x={w.x}
              y={w.y}
              width="7"
              height="7"
              rx="1"
              fill={w.c}
              fillOpacity="0.88"
              className="animate-kaizen-twinkle"
              style={{ animationDelay: w.d }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. LiveOpsMarquee — Vivid Midnight Ticker Bar                              */
/* -------------------------------------------------------------------------- */
export interface MarqueeHighlight {
  label: string;
  value: string;
  accent?: 'brand' | 'emerald' | 'amber' | 'rose';
  onClick?: () => void;
}

export const LiveOpsMarquee: React.FC<{
  items: MarqueeHighlight[];
  className?: string;
}> = ({ items, className = '' }) => {
  if (!items || items.length === 0) return null;

  const getValueClass = (accent?: MarqueeHighlight['accent']) => {
    if (accent === 'emerald') return 'text-emerald-600 dark:text-emerald-400';
    if (accent === 'amber') return 'text-amber-600 dark:text-amber-300';
    if (accent === 'rose') return 'text-rose-600 dark:text-rose-400';
    return 'text-indigo-700 dark:text-cyan-300';
  };

  const getDotColor = (accent?: MarqueeHighlight['accent']) => {
    if (accent === 'emerald') return 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]';
    if (accent === 'amber') return 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]';
    if (accent === 'rose') return 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.75)]';
    return 'bg-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.75)]';
  };

  const renderTrack = (prefix: string) => (
    <div className="flex items-center shrink-0">
      {items.map((item, idx) => (
        <button
          key={`${prefix}-${idx}`}
          type="button"
          onClick={() => {
            playClickChime();
            item.onClick?.();
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs whitespace-nowrap transition-colors ${
            item.onClick
              ? 'cursor-pointer hover:bg-indigo-500/10'
              : 'cursor-default'
          }`}
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(item.accent)}`} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-indigo-200/70">
            {item.label}
          </span>
          <span className={`font-mono font-bold tabular-nums ${getValueClass(item.accent)}`}>
            {item.value}
          </span>
          <span className="text-stone-300 dark:text-indigo-500/40 ml-2 font-bold" aria-hidden="true">★</span>
        </button>
      ))}
    </div>
  );

  return (
    <div
      className={`kaizen-marquee-wrapper relative overflow-hidden rounded-xl bg-white dark:bg-[#0B0A22] border-[1.5px] border-stone-200/90 dark:border-indigo-500/40 shadow-sm ${className}`}
      aria-label="Live team performance ticker"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-white dark:from-[#0B0A22] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-white dark:from-[#0B0A22] to-transparent z-10"
      />

      <div className="kaizen-marquee-track">
        {renderTrack('track-a')}
        {renderTrack('track-b')}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. QuotaBossCard — Video-Inspired "Monthly Quota Boss" Progress Bar        */
/* -------------------------------------------------------------------------- */
export const QuotaBossCard: React.FC<{
  totalAchievedSales: number;
  totalSalesQuota: number;
  onInspectTargets?: () => void;
}> = ({ totalAchievedSales, totalSalesQuota, onInspectTargets }) => {
  const safeQuota = Math.max(1, totalSalesQuota);
  const progressPct = Math.min(100, Math.max(0, (totalAchievedSales / safeQuota) * 100));
  const remainingGap = Math.max(0, totalSalesQuota - totalAchievedSales);
  const totalSegments = 24;
  const clearedSegments = Math.min(
    totalSegments,
    Math.max(totalAchievedSales > 0 ? 1 : 0, Math.round((progressPct / 100) * totalSegments))
  );

  return (
    <div className="main-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          {/* Expressive Pixel-Studio Boss Icon */}
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-[#23123E] border-[1.5px] border-rose-200 dark:border-fuchsia-500/45 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(236,72,153,0.18)]">
            <svg width="34" height="34" viewBox="0 0 40 40" className="animate-kaizen-float" aria-hidden="true">
              <path d="M9 11 L15 5 L17 12 Z" fill="#A855F7" />
              <path d="M31 11 L25 5 L23 12 Z" fill="#A855F7" />
              <rect x="8" y="10" width="24" height="22" rx="6" fill="#7C3AED" stroke="#C084FC" strokeWidth="1.8" />
              <rect x="13" y="17" width="4" height="5" rx="1.5" fill="#FDE047" />
              <rect x="23" y="17" width="4" height="5" rx="1.5" fill="#FDE047" />
              <path d="M15 26 Q20 23 25 26" stroke="#FB7185" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-arcade text-xs sm:text-sm font-bold text-stone-900 dark:text-white tracking-tight">
                December&apos;26 Quota Boss
              </span>
              <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">
                {progressPct.toFixed(1)}% Cleared
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-indigo-200/75 mt-0.5 font-mono tabular-nums">
              Achieved <strong className="text-emerald-600 dark:text-emerald-400">৳{totalAchievedSales.toLocaleString('en-BD')}</strong> ·{' '}
              Remaining <strong className="text-rose-600 dark:text-rose-400">৳{remainingGap.toLocaleString('en-BD')}</strong> of ৳{totalSalesQuota.toLocaleString('en-BD')}
            </p>
          </div>
        </div>

        {onInspectTargets && (
          <button
            type="button"
            onClick={() => {
              playClickChime();
              onInspectTargets();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-semibold shadow-sm transition-all active:translate-y-0.5 cursor-pointer self-start sm:self-center shrink-0"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>View Target Slabs</span>
          </button>
        )}
      </div>

      {/* Segmented Arcade Boss HP / Quota Progress Bar */}
      <div className="inner-well rounded-xl p-2.5">
        <div className="flex items-center gap-1">
          {Array.from({ length: totalSegments }).map((_, idx) => {
            const isCleared = idx < clearedSegments;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0.3, scaleY: 0.7 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{ duration: 0.25, delay: idx * 0.015 }}
                className={`flex-1 h-3 rounded-[3px] transition-colors ${
                  isCleared
                    ? 'bg-gradient-to-t from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(52,211,153,0.55)]'
                    : 'bg-rose-500/20 dark:bg-rose-500/25 border border-rose-500/25'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. DailyQuestsGrid — Video-Inspired 4 Live Operational Quest Cards         */
/* -------------------------------------------------------------------------- */
export interface DailyQuestMetric {
  id: string;
  title: string;
  current: number;
  target: number;
  rewardLabel: string;
  accent: 'indigo' | 'cyan' | 'emerald' | 'amber';
  icon: 'slab' | 'calls' | 'tasks' | 'audits';
  onClick?: () => void;
}

export const DailyQuestsGrid: React.FC<{ quests: DailyQuestMetric[] }> = ({ quests }) => {
  const accentStyles: Record<DailyQuestMetric['accent'], { box: string; bar: string; text: string }> = {
    indigo: {
      box: 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-400/40',
      bar: 'from-indigo-500 to-violet-400',
      text: 'text-indigo-600 dark:text-indigo-300',
    },
    cyan: {
      box: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-400/40',
      bar: 'from-cyan-500 to-sky-400',
      text: 'text-sky-600 dark:text-cyan-300',
    },
    emerald: {
      box: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/40',
      bar: 'from-emerald-500 to-teal-400',
      text: 'text-emerald-600 dark:text-emerald-300',
    },
    amber: {
      box: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-400/40',
      bar: 'from-amber-500 to-yellow-400',
      text: 'text-amber-600 dark:text-amber-300',
    },
  };

  const renderIcon = (icon: DailyQuestMetric['icon']) => {
    if (icon === 'slab') return <Target className="w-4 h-4" />;
    if (icon === 'calls') return <PhoneCall className="w-4 h-4" />;
    if (icon === 'tasks') return <CheckSquare className="w-4 h-4" />;
    return <Headphones className="w-4 h-4" />;
  };

  return (
    <div className="main-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          <h3 className="font-arcade text-xs sm:text-sm font-bold text-stone-900 dark:text-white tracking-tight">
            Operational Quests
          </h3>
        </div>
        <span className="text-[11px] font-mono text-stone-500 dark:text-indigo-200/70">
          Live Team Benchmarks
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {quests.map((q, idx) => {
          const safeTarget = Math.max(1, q.target);
          const pct = Math.min(100, Math.round((q.current / safeTarget) * 100));
          const done = q.current >= q.target && q.target > 0;
          const style = accentStyles[q.accent];

          return (
            <motion.button
              key={q.id}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              whileHover={{ y: -2 }}
              onClick={() => {
                playClickChime();
                q.onClick?.();
              }}
              className={`inner-well text-left rounded-xl p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                done ? 'ring-1 ring-emerald-400/50 dark:border-emerald-400/50!' : ''
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${style.box}`}>
                  {renderIcon(q.icon)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-stone-900 dark:text-white leading-snug">
                    {q.title}
                  </div>
                  <div className={`text-[11px] font-mono mt-0.5 ${done ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-stone-500 dark:text-indigo-200/70'}`}>
                    {q.current} / {q.target} · {q.rewardLabel}
                  </div>
                </div>
              </div>

              <div className="w-full h-2 bg-stone-200/90 dark:bg-[#191642] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(q.current > 0 ? 6 : 0, pct)}%` }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className={`h-full rounded-full bg-gradient-to-r kaizen-progress-shimmer ${
                    done ? 'from-emerald-500 to-cyan-400' : style.bar
                  }`}
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. TargetJourneyMap — Luminous Adventure Map with Traveling Mascot Bot     */
/* -------------------------------------------------------------------------- */
interface TargetJourneyMapProps {
  totalAchievedSales: number;
  totalSalesQuota: number;
  divisionLabel?: string;
}

const MILESTONE_SLABS = [
  { pct: 40, label: '40% Slab', reward: '5 Marks' },
  { pct: 50, label: '50% Slab', reward: '15 Marks' },
  { pct: 60, label: '60% Slab', reward: '30 Marks' },
  { pct: 70, label: '70% Slab', reward: 'Full KPI' },
  { pct: 80, label: '80% Slab', reward: 'Stretch' },
  { pct: 100, label: '100% Goal', reward: 'Target Met' },
];

export const TargetJourneyMap: React.FC<TargetJourneyMapProps> = ({
  totalAchievedSales,
  totalSalesQuota,
  divisionLabel = "December'26 Target Adventure Map",
}) => {
  const currentPct = totalSalesQuota > 0 ? (totalAchievedSales / totalSalesQuota) * 100 : 0;

  const currentStepIdx = (() => {
    for (let i = MILESTONE_SLABS.length - 1; i >= 0; i--) {
      if (currentPct >= MILESTONE_SLABS[i].pct) return i;
    }
    return 0;
  })();

  const [selectedIdx, setSelectedIdx] = useState<number>(currentStepIdx);
  const activeSlab = MILESTONE_SLABS[selectedIdx] || MILESTONE_SLABS[0];
  const milestoneAmount = Math.round((totalSalesQuota * activeSlab.pct) / 100);
  const gapToMilestone = Math.max(0, milestoneAmount - totalAchievedSales);
  const isUnlocked = currentPct >= activeSlab.pct;

  const nodes = [
    { x: 75, y: 92 },
    { x: 225, y: 52 },
    { x: 375, y: 96 },
    { x: 525, y: 48 },
    { x: 675, y: 88 },
    { x: 830, y: 46 },
  ];

  const pathD =
    'M 75 92 C 150 92, 150 52, 225 52 C 300 52, 300 96, 375 96 C 450 96, 450 48, 525 48 C 600 48, 600 88, 675 88 C 750 88, 755 46, 830 46';

  const botNode = nodes[currentStepIdx] || nodes[0];

  return (
    <div className="main-card rounded-2xl p-5 sm:p-6 space-y-4 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-400/40 flex items-center justify-center text-amber-600 dark:text-amber-300 shrink-0">
            <Flag className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-arcade text-xs sm:text-sm font-bold text-stone-900 dark:text-white tracking-tight">
              {divisionLabel}
            </h3>
            <p className="text-xs text-stone-500 dark:text-indigo-200/75">
              Click any glowing checkpoint to inspect BDT threshold &amp; remaining gap
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <span className="text-stone-500 dark:text-indigo-200/70">Attainment:</span>
          <span className="font-bold text-indigo-600 dark:text-cyan-300">
            {currentPct.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Luminous Curved SVG Trail */}
      <div className="inner-well relative w-full overflow-x-auto no-scrollbar rounded-xl px-3 py-4">
        <div className="min-w-[500px] lg:min-w-0 relative">
          <svg
            viewBox="0 0 905 140"
            className="w-full h-36 overflow-visible"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="adventureTrailGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="50%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>

            {/* Base dotted guide */}
            <path
              d={pathD}
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeDasharray="6 7"
              strokeLinecap="round"
              className="text-stone-300 dark:text-indigo-400/30 animate-kaizen-dash"
            />

            {/* Illuminated gradient progress path */}
            <motion.path
              d={pathD}
              fill="none"
              stroke="url(#adventureTrailGlow)"
              strokeWidth="4.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: Math.min(1, Math.max(0.05, currentPct / 100)) }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Checkpoint Nodes */}
            {MILESTONE_SLABS.map((slab, idx) => {
              const pos = nodes[idx];
              const reached = currentPct >= slab.pct;
              const isSelected = selectedIdx === idx;
              const isBotHere = currentStepIdx === idx;

              return (
                <g
                  key={slab.pct}
                  onClick={() => {
                    playClickChime();
                    setSelectedIdx(idx);
                  }}
                  className="cursor-pointer group"
                >
                  {(isBotHere || isSelected) && (
                    <motion.circle
                      cx={pos.x}
                      cy={pos.y}
                      r="23"
                      fill="none"
                      stroke={reached ? '#34D399' : '#818CF8'}
                      strokeWidth="1.8"
                      initial={{ scale: 0.88, opacity: 0.7 }}
                      animate={{ scale: [0.88, 1.16, 0.88], opacity: [0.65, 0.18, 0.65] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}

                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSelected ? 18 : 16}
                    className={`transition-all ${
                      reached
                        ? 'fill-emerald-500 stroke-white dark:stroke-[#0D0B25]'
                        : isSelected
                          ? 'fill-indigo-600 dark:fill-[#7C6BFF] stroke-white dark:stroke-[#0D0B25]'
                          : 'fill-white dark:fill-[#1B184B] stroke-stone-300 dark:stroke-indigo-400/50 group-hover:stroke-indigo-400'
                    }`}
                    strokeWidth="2.5"
                  />

                  <text
                    x={pos.x}
                    y={pos.y + 3.5}
                    textAnchor="middle"
                    className={`text-[9.5px] font-mono font-bold pointer-events-none ${
                      reached || isSelected
                        ? 'fill-white'
                        : 'fill-stone-700 dark:fill-indigo-100'
                    }`}
                  >
                    {slab.pct}%
                  </text>

                  <text
                    x={pos.x}
                    y={pos.y + 32}
                    textAnchor="middle"
                    className={`text-[10.5px] font-semibold pointer-events-none ${
                      isSelected
                        ? 'fill-stone-900 dark:fill-white'
                        : 'fill-stone-500 dark:fill-indigo-200/75'
                    }`}
                  >
                    {slab.reward}
                  </text>
                </g>
              );
            })}

            {/* Traveling Kaizen Companion Mascot */}
            <motion.g
              initial={{ x: botNode.x - 18, y: botNode.y - 52 }}
              animate={{ x: botNode.x - 18, y: botNode.y - 52 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              className="pointer-events-none"
            >
              <foreignObject width="36" height="36" x="0" y="0">
                <div className="flex items-center justify-center">
                  <KaizenBotMascot size={34} mood={currentPct >= 70 ? 'cheering' : 'happy'} />
                </div>
              </foreignObject>
            </motion.g>
          </svg>
        </div>
      </div>

      {/* Interactive Milestone Detail Strip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlab.pct}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="inner-well flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isUnlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {activeSlab.label} ({activeSlab.reward})
            </span>
            <span className="text-stone-300 dark:text-indigo-400/30" aria-hidden="true">·</span>
            <span className="text-stone-600 dark:text-indigo-200/80 font-mono tabular-nums">
              Threshold: <strong className="text-stone-900 dark:text-white">৳{milestoneAmount.toLocaleString('en-BD')}</strong>
            </span>
          </div>

          <div className="font-mono tabular-nums text-stone-600 dark:text-indigo-200/80">
            {isUnlocked ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                Unlocked (+৳{(totalAchievedSales - milestoneAmount).toLocaleString('en-BD')})
              </span>
            ) : (
              <span>
                Remaining Gap: <strong className="text-amber-600 dark:text-amber-300">৳{gapToMilestone.toLocaleString('en-BD')}</strong>
              </span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. CoachingFocusWheel — Vibrant Jewel-Toned Spinning Wheel + Sound FX      */
/* -------------------------------------------------------------------------- */
const WHEEL_SEGMENTS = [
  {
    label: 'Opening Hook',
    short: 'Opening',
    color: '#6366F1',
    tip: 'Audit the first 20 seconds of today’s calls—spark warm curiosity and anchor value before mentioning tuition fees.',
  },
  {
    label: 'Needs Discovery',
    short: 'Discovery',
    color: '#10B981',
    tip: 'Ask 2 diagnostic questions about the student’s exam goal and target batch before pitching.',
  },
  {
    label: 'Objection Handling',
    short: 'Objections',
    color: '#F59E0B',
    tip: 'Drill fee & guardian hesitation rebuttals using the Call Pitch Journey templates.',
  },
  {
    label: 'Closing Urgency',
    short: 'Closing',
    color: '#EC4899',
    tip: 'Ask clearly for enrollment commitment and immediately share the 1-click bKash/Nagad payment message.',
  },
  {
    label: 'Talktime & Leads',
    short: 'Leads',
    color: '#06B6D4',
    tip: 'Keep reach momentum strong during 4–6 PM peak hours and protect balanced customer dialogue.',
  },
  {
    label: 'Follow-Up Cadence',
    short: 'Pitch',
    color: '#8B5CF6',
    tip: 'Clear yesterday’s warm Interested callbacks before 5 PM and log accurate dispositions.',
  },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', cx, cy, 'L', start.x, start.y, 'A', r, r, 0, largeArc, 0, end.x, end.y, 'Z'].join(' ');
}

export const CoachingFocusWheel: React.FC<{
  onOpenPitchModal?: () => void;
  onNavigateTasks?: () => void;
}> = ({ onOpenPitchModal, onNavigateTasks }) => {
  const [rotation, setRotation] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  const sliceAngle = 360 / WHEEL_SEGMENTS.length;

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    playWheelSpinSound();

    const winningIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const extraTurns = 360 * (3 + Math.floor(Math.random() * 2));
    const sliceCenter = winningIdx * sliceAngle + sliceAngle / 2;
    const targetMod = (360 - sliceCenter) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextRotation = rotation + extraTurns + delta;

    setRotation(nextRotation);
    setTimeout(() => {
      setSelectedIdx(winningIdx);
      setIsSpinning(false);
      playVictoryChord();
    }, 2400);
  };

  const activeFocus = WHEEL_SEGMENTS[selectedIdx];

  return (
    <div className="main-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-arcade text-xs sm:text-sm font-bold text-stone-900 dark:text-white tracking-tight">
            Coaching Wheel
          </h3>
          <p className="text-xs text-stone-500 dark:text-indigo-200/75 mt-0.5">
            Spin to pick today&apos;s advisor coaching &amp; call-audit theme
          </p>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-[#7C6BFF] dark:hover:bg-[#9082FF] disabled:opacity-60 text-white text-xs font-bold shadow-[0_4px_14px_rgba(124,107,255,0.4)] transition-all active:translate-y-0.5 cursor-pointer shrink-0"
        >
          <RotateCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'Spinning...' : 'Spin the wheel'}</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          {/* Glowing Top Needle */}
          <div
            aria-hidden="true"
            className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[13px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-[0_2px_6px_rgba(251,191,36,0.75)]"
          />

          <svg
            viewBox="0 0 200 200"
            className="w-full h-full drop-shadow-[0_8px_18px_rgba(4,3,24,0.45)]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? 'transform 2.4s cubic-bezier(0.12, 0.82, 0.16, 1)'
                : 'transform 0.3s ease-out',
            }}
          >
            {WHEEL_SEGMENTS.map((seg, idx) => {
              const startA = idx * sliceAngle;
              const endA = startA + sliceAngle;
              const midA = startA + sliceAngle / 2;
              const labelPos = polarToCartesian(100, 100, 62, midA);

              return (
                <g
                  key={seg.short}
                  onClick={() => {
                    if (!isSpinning) {
                      playClickChime();
                      setSelectedIdx(idx);
                    }
                  }}
                  className="cursor-pointer"
                >
                  <path
                    d={describeSlice(100, 100, 94, startA, endA)}
                    fill={seg.color}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midA - 90}, ${labelPos.x}, ${labelPos.y})`}
                    className="fill-white text-[10px] font-bold pointer-events-none select-none"
                  >
                    {seg.short}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="19" className="fill-white dark:fill-[#131133]" stroke="#FBBF24" strokeWidth="2.5" />
            <circle cx="100" cy="100" r="7" fill="#FBBF24" />
          </svg>
        </div>

        <div className="flex-1 min-w-0 space-y-3 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFocus.label}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
              className="inner-well p-3.5 rounded-xl space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeFocus.color }}
                />
                <span className="text-xs font-bold text-stone-900 dark:text-white">
                  {activeFocus.label}
                </span>
                <Flame className="w-3.5 h-3.5 text-amber-400 ml-auto shrink-0" />
              </div>
              <p className="text-xs text-stone-600 dark:text-indigo-100/80 leading-relaxed">
                {activeFocus.tip}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenPitchModal && (
              <button
                type="button"
                onClick={() => {
                  playClickChime();
                  onOpenPitchModal();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200/80 dark:bg-[#1E1A4D] dark:hover:bg-[#292366] border border-stone-200/80 dark:border-indigo-400/35 text-xs font-semibold text-stone-800 dark:text-indigo-100 transition-colors cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
                <span>Open Pitch Scripts</span>
              </button>
            )}
            {onNavigateTasks && (
              <button
                type="button"
                onClick={() => {
                  playClickChime();
                  onNavigateTasks();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
              >
                <span>Assign Coaching Task</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
