import React from 'react';
import executiveHubImg from '../assets/images/executive_hub_illustration_1795793449531.jpg';
import targetMilestoneImg from '../assets/images/target_milestone_illustration_1795793451579.jpg';
import aiAuditImg from '../assets/images/ai_audit_illustration_1795793451092.jpg';
import teamCoachingImg from '../assets/images/team_coaching_illustration_1795793450626.jpg';

export type IllustrationVariant = 'executive' | 'target' | 'ai_audit' | 'coaching';

interface EditorialIllustrationProps {
  variant: IllustrationVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  alt?: string;
}

const ILLUSTRATION_MAP: Record<IllustrationVariant, { src: string; defaultAlt: string }> = {
  executive: {
    src: executiveHubImg,
    defaultAlt: 'Executive performance analytics and revenue velocity illustration',
  },
  target: {
    src: targetMilestoneImg,
    defaultAlt: 'Monthly sales quota target and milestone attainment illustration',
  },
  ai_audit: {
    src: aiAuditImg,
    defaultAlt: 'Automated operational intelligence and KPI audit illustration',
  },
  coaching: {
    src: teamCoachingImg,
    defaultAlt: 'Advisor call operations and voice coaching illustration',
  },
};

const SIZE_CLASSES: Record<NonNullable<EditorialIllustrationProps['size']>, string> = {
  xs: 'w-24 sm:w-28 aspect-[4/3] rounded-xl',
  sm: 'w-32 sm:w-36 aspect-[4/3] rounded-2xl',
  md: 'w-44 sm:w-48 aspect-[4/3] rounded-2xl',
  lg: 'w-56 sm:w-64 aspect-[4/3] rounded-2xl',
};

export const EditorialIllustration: React.FC<EditorialIllustrationProps> = ({
  variant,
  size = 'md',
  className = '',
  alt,
}) => {
  const item = ILLUSTRATION_MAP[variant];

  return (
    <div
      className={`group relative overflow-hidden shrink-0 bg-[#0f172a] border border-slate-200/80 dark:border-slate-700/80 shadow-md ring-1 ring-black/5 dark:ring-white/10 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={item.src}
        alt={alt || item.defaultAlt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-slate-950/20 via-transparent to-white/5"
      />
    </div>
  );
};
