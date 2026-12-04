import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Target,
  Sparkles,
  Waves,
  Layers,
  Orbit,
} from 'lucide-react';
import claudeExecutiveImg from '../assets/images/claude_v2_executive_1796390019055.jpg';
import claudeTargetImg from '../assets/images/claude_v2_target_1796390019970.jpg';
import claudeAiBriefingImg from '../assets/images/claude_v2_ai_audit_1796390020260.jpg';
import claudeCoachingImg from '../assets/images/claude_v2_coaching_1796390019739.jpg';
import claudeTasksImg from '../assets/images/claude_v2_tasks_1796390021149.jpg';
import claudeTeamImg from '../assets/images/claude_v2_team_1796390021263.jpg';

export type IllustrationVariant =
  | 'executive'
  | 'target'
  | 'ai_audit'
  | 'coaching'
  | 'tasks'
  | 'timer'
  | 'team'
  | 'empty';

interface EditorialIllustrationProps {
  variant: IllustrationVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  alt?: string;
  frameless?: boolean;
}

const GENERATED_MAP: Partial<
  Record<
    IllustrationVariant,
    {
      src: string;
      defaultAlt: string;
      Icon: React.ComponentType<{ className?: string }>;
    }
  >
> = {
  executive: {
    src: claudeExecutiveImg,
    defaultAlt:
      'Editorial illustration of terracotta arches, ascending ivory curve, and orbital lines on deep slate',
    Icon: BarChart3,
  },
  target: {
    src: claudeTargetImg,
    defaultAlt:
      'Editorial illustration of rising terracotta sun orb over stepped ivory monolith planes',
    Icon: Target,
  },
  ai_audit: {
    src: claudeAiBriefingImg,
    defaultAlt:
      'Editorial illustration of radial terracotta starburst over layered translucent ivory planes',
    Icon: Sparkles,
  },
  coaching: {
    src: claudeCoachingImg,
    defaultAlt:
      'Editorial illustration of overlapping terracotta and slate rings with flowing harmonic waves',
    Icon: Waves,
  },
  tasks: {
    src: claudeTasksImg,
    defaultAlt:
      'Editorial illustration of balanced terracotta, sage, and ivory stones beside geometric folio cards',
    Icon: Layers,
  },
  team: {
    src: claudeTeamImg,
    defaultAlt:
      'Editorial illustration of interconnected translucent pillars and orbital spheres around a warm core',
    Icon: Orbit,
  },
};

const SECONDARY_ALTS: Record<'timer' | 'empty', string> = {
  timer:
    'Editorial illustration of minimalist sand curves and orbital arc on deep slate',
  empty:
    'Editorial illustration of layered translucent folio cards and terracotta orb on deep slate',
};

const SIZE_CLASSES: Record<
  NonNullable<EditorialIllustrationProps['size']>,
  string
> = {
  xs: 'w-28 sm:w-32 aspect-[4/3] rounded-xl',
  sm: 'w-36 sm:w-44 aspect-[4/3] rounded-2xl',
  md: 'w-48 sm:w-56 aspect-[4/3] rounded-2xl',
  lg: 'w-60 sm:w-72 aspect-[4/3] rounded-2xl',
};

const renderSecondaryEditorialSvg = (variant: 'timer' | 'empty') => {
  if (variant === 'timer') {
    return (
      <svg
        viewBox="0 0 240 180"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="timerGlow" cx="50%" cy="48%" r="45%">
            <stop offset="0%" stopColor="#D97757" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#111827" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="180" fill="#111827" />
        <circle cx="120" cy="90" r="72" fill="url(#timerGlow)" className="animate-kaizen-twinkle" />

        {/* Orbital pendulum arc */}
        <ellipse
          cx="120"
          cy="90"
          rx="68"
          ry="34"
          transform="rotate(-24 120 90)"
          fill="none"
          stroke="#7CA08D"
          strokeWidth="1.6"
          strokeOpacity="0.82"
        />
        <ellipse
          cx="120"
          cy="90"
          rx="54"
          ry="54"
          fill="none"
          stroke="#F3EFE6"
          strokeWidth="1"
          strokeDasharray="3 5"
          strokeOpacity="0.5"
          className="animate-kaizen-orbit"
        />

        {/* Sculptural geometric hourglass cones */}
        <path
          d="M90 42 H150 L122 86 H118 Z"
          fill="#F3EFE6"
          fillOpacity="0.92"
        />
        <path
          d="M118 94 H122 L150 138 H90 Z"
          fill="#D97757"
          fillOpacity="0.92"
        />
        <circle cx="164" cy="54" r="7" fill="#7CA08D" className="animate-kaizen-float" />
        <circle
          cx="76"
          cy="126"
          r="5"
          fill="#D97757"
          className="animate-kaizen-twinkle"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 180"
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="emptyGlow" cx="56%" cy="46%" r="42%">
          <stop offset="0%" stopColor="#D97757" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#111827" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="180" fill="#111827" />
      <circle cx="132" cy="86" r="68" fill="url(#emptyGlow)" className="animate-kaizen-twinkle" />

      {/* Layered translucent folio planes */}
      <polygon
        points="48,108 118,52 192,82 122,138"
        fill="#F3EFE6"
        fillOpacity="0.18"
      />
      <polygon
        points="54,94 124,42 188,76 118,128"
        fill="#F3EFE6"
        fillOpacity="0.88"
      />

      {/* Sage & terracotta calm geometric lens */}
      <g className="animate-kaizen-float">
        <circle
          cx="144"
          cy="82"
          r="24"
          fill="#7CA08D"
          fillOpacity="0.72"
        />
        <circle
          cx="134"
          cy="78"
          r="14"
          fill="#D97757"
        />
      </g>
      <ellipse
        cx="120"
        cy="92"
        rx="74"
        ry="28"
        transform="rotate(-14 120 92)"
        fill="none"
        stroke="#F3EFE6"
        strokeWidth="1"
        strokeDasharray="2 4"
        strokeOpacity="0.55"
        className="animate-kaizen-dash"
      />
    </svg>
  );
};

export const EditorialIllustration: React.FC<EditorialIllustrationProps> = ({
  variant,
  size = 'md',
  className = '',
  alt,
  frameless = false,
}) => {
  const generated = GENERATED_MAP[variant];
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!generated) {
    const secondaryKey = variant === 'timer' ? 'timer' : 'empty';
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        role="img"
        aria-label={alt || SECONDARY_ALTS[secondaryKey]}
        className={`group relative overflow-hidden shrink-0 select-none flex items-center justify-center ${
          frameless
            ? 'bg-transparent'
            : 'bg-[#111827] border border-slate-200/80 dark:border-slate-700/70 shadow-2xs ring-1 ring-black/5 dark:ring-white/10'
        } ${SIZE_CLASSES[size]} ${className}`}
      >
        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          {renderSecondaryEditorialSvg(secondaryKey)}
        </div>
        {!frameless && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
          />
        )}
      </motion.div>
    );
  }

  const FallbackIcon = generated.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative overflow-hidden shrink-0 select-none ${
        frameless
          ? 'bg-transparent'
          : 'bg-[#111827] border border-slate-200/80 dark:border-slate-700/70 shadow-2xs ring-1 ring-black/5 dark:ring-white/10'
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      {hasError ? (
        <div className="w-full h-full flex items-center justify-center bg-[#111827] text-[#D97757]">
          <FallbackIcon className="w-8 h-8 opacity-85" />
        </div>
      ) : (
        <img
          src={generated.src}
          alt={alt || generated.defaultAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.05] ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {!frameless && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/20 via-transparent to-white/[0.02]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
          />
        </>
      )}
    </motion.div>
  );
};
