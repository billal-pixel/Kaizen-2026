export type TargetDivisionGroup = 'Station' | 'CLM' | 'Virtual';

export interface MonthlyTargetTier {
  id: string;
  team: TargetDivisionGroup;
  advisorType: string;
  aliases: string[];
  targetAmount: number;
  fteCount: number;
  targetPerAdvisor: number;
  pct80: number; // Full KPI
  pct70: number; // Full KPI
  pct60: number; // 30 Marks
  pct50: number; // 15 Marks
  pct40: number; // 5 Marks
}

export const TARGET_MONTH_LABEL = "December'26";

export const DECEMBER_2026_TARGETS: MonthlyTargetTier[] = [
  // Station Team
  {
    id: 'station-star-squad',
    team: 'Station',
    advisorType: 'Star Squad',
    aliases: ['star squad', 'star'],
    targetAmount: 6500000,
    fteCount: 10,
    targetPerAdvisor: 650000,
    pct80: 520000,
    pct70: 455000,
    pct60: 390000,
    pct50: 325000,
    pct40: 260000,
  },
  {
    id: 'station-elite',
    team: 'Station',
    advisorType: 'Elite',
    aliases: ['elite'],
    targetAmount: 5850000,
    fteCount: 13,
    targetPerAdvisor: 450000,
    pct80: 360000,
    pct70: 315000,
    pct60: 270000,
    pct50: 225000,
    pct40: 180000,
  },
  {
    id: 'station-achiever',
    team: 'Station',
    advisorType: 'Achiever',
    aliases: ['achiever'],
    targetAmount: 7500000,
    fteCount: 30,
    targetPerAdvisor: 250000,
    pct80: 200000,
    pct70: 175000,
    pct60: 150000,
    pct50: 125000,
    pct40: 100000,
  },
  {
    id: 'station-riser',
    team: 'Station',
    advisorType: 'Riser',
    aliases: ['riser'],
    targetAmount: 1320000,
    fteCount: 22,
    targetPerAdvisor: 60000,
    pct80: 48000,
    pct70: 42000,
    pct60: 36000,
    pct50: 30000,
    pct40: 24000,
  },

  // CLM Team
  {
    id: 'clm-class-679',
    team: 'CLM',
    advisorType: 'Class 6,7,9',
    aliases: ['class 6,7,9', 'class 6, 7, 9', '6,7,9', 'clm 6,7,9'],
    targetAmount: 8800000,
    fteCount: 8,
    targetPerAdvisor: 1100000,
    pct80: 880000,
    pct70: 770000,
    pct60: 660000,
    pct50: 550000,
    pct40: 440000,
  },
  {
    id: 'clm-class-8',
    team: 'CLM',
    advisorType: 'Class 8',
    aliases: ['class 8', 'clm 8'],
    targetAmount: 10500000,
    fteCount: 7,
    targetPerAdvisor: 1500000,
    pct80: 1200000,
    pct70: 1050000,
    pct60: 900000,
    pct50: 750000,
    pct40: 600000,
  },

  // Virtual Team
  {
    id: 'virtual-elite',
    team: 'Virtual',
    advisorType: 'Elite',
    aliases: ['elite'],
    targetAmount: 7200000,
    fteCount: 18,
    targetPerAdvisor: 400000,
    pct80: 320000,
    pct70: 280000,
    pct60: 240000,
    pct50: 200000,
    pct40: 160000,
  },
  {
    id: 'virtual-achiever',
    team: 'Virtual',
    advisorType: 'Achiever',
    aliases: ['achiever'],
    targetAmount: 5500000,
    fteCount: 22,
    targetPerAdvisor: 250000,
    pct80: 200000,
    pct70: 175000,
    pct60: 150000,
    pct50: 125000,
    pct40: 100000,
  },
  {
    id: 'virtual-newbie',
    team: 'Virtual',
    advisorType: 'Newbie',
    aliases: ['newbie'],
    targetAmount: 150000,
    fteCount: 3,
    targetPerAdvisor: 50000,
    pct80: 40000,
    pct70: 35000,
    pct60: 30000,
    pct50: 25000,
    pct40: 20000,
  },
];

export function matchesTargetTier(
  tier: MonthlyTargetTier,
  division: 'stationed' | 'virtual',
  subTeam?: string
): boolean {
  const normSub = (subTeam || '').trim().toLowerCase();
  if (!normSub) return false;

  if (tier.team === 'CLM') {
    return tier.aliases.some((alias) => normSub === alias || normSub.includes(alias));
  }

  const expectedTeam: TargetDivisionGroup = division === 'stationed' ? 'Station' : 'Virtual';
  if (tier.team !== expectedTeam) return false;

  return tier.aliases.some((alias) => normSub === alias || normSub.includes(alias));
}

export function getMonthlyTargetForAdvisor(
  division: 'stationed' | 'virtual',
  subTeam?: string
): number {
  const normSub = (subTeam || '').trim().toLowerCase();
  if (!normSub) return 0;

  // Check CLM tiers first if subTeam specifies Class 6,7,9 or Class 8
  const clmMatch = DECEMBER_2026_TARGETS.find(
    (t) => t.team === 'CLM' && t.aliases.some((a) => normSub === a || normSub.includes(a))
  );
  if (clmMatch) return clmMatch.targetPerAdvisor;

  const teamName: TargetDivisionGroup = division === 'stationed' ? 'Station' : 'Virtual';
  const exactMatch = DECEMBER_2026_TARGETS.find(
    (t) => t.team === teamName && t.aliases.some((a) => normSub === a || normSub.includes(a))
  );
  if (exactMatch) return exactMatch.targetPerAdvisor;

  // Legacy Station Newbie fallback (50,000)
  if (division === 'stationed' && normSub.includes('newbie')) {
    return 50000;
  }

  return 0;
}

export interface KpiSlabStatus {
  pct: number;
  slabLabel: string;
  marksLabel: string;
  tone: 'emerald' | 'sky' | 'amber' | 'rose' | 'slate';
  nextMilestoneLabel: string | null;
  nextMilestoneAmount: number | null;
  amountNeededForNext: number;
}

export function getKpiSlabStatus(achievedSales: number, salesTarget: number): KpiSlabStatus {
  if (!salesTarget || salesTarget <= 0) {
    return {
      pct: 0,
      slabLabel: 'No Target',
      marksLabel: '—',
      tone: 'slate',
      nextMilestoneLabel: null,
      nextMilestoneAmount: null,
      amountNeededForNext: 0,
    };
  }

  const pct = (achievedSales / salesTarget) * 100;
  const th40 = Math.round(salesTarget * 0.4);
  const th50 = Math.round(salesTarget * 0.5);
  const th60 = Math.round(salesTarget * 0.6);
  const th70 = Math.round(salesTarget * 0.7);
  const th80 = Math.round(salesTarget * 0.8);
  const th100 = Math.round(salesTarget);

  if (pct >= 100) {
    return {
      pct,
      slabLabel: '100% Target',
      marksLabel: 'Full KPI',
      tone: 'emerald',
      nextMilestoneLabel: null,
      nextMilestoneAmount: null,
      amountNeededForNext: 0,
    };
  }
  if (pct >= 80) {
    return {
      pct,
      slabLabel: '80%+ Tier',
      marksLabel: 'Full KPI',
      tone: 'emerald',
      nextMilestoneLabel: '100% Target',
      nextMilestoneAmount: th100,
      amountNeededForNext: Math.max(0, th100 - achievedSales),
    };
  }
  if (pct >= 70) {
    return {
      pct,
      slabLabel: '70%+ Tier',
      marksLabel: 'Full KPI',
      tone: 'emerald',
      nextMilestoneLabel: '80% Tier',
      nextMilestoneAmount: th80,
      amountNeededForNext: Math.max(0, th80 - achievedSales),
    };
  }
  if (pct >= 60) {
    return {
      pct,
      slabLabel: '60% Tier',
      marksLabel: '30 Marks',
      tone: 'sky',
      nextMilestoneLabel: '70% Full KPI',
      nextMilestoneAmount: th70,
      amountNeededForNext: Math.max(0, th70 - achievedSales),
    };
  }
  if (pct >= 50) {
    return {
      pct,
      slabLabel: '50% Tier',
      marksLabel: '15 Marks',
      tone: 'amber',
      nextMilestoneLabel: '60% (30 Marks)',
      nextMilestoneAmount: th60,
      amountNeededForNext: Math.max(0, th60 - achievedSales),
    };
  }
  if (pct >= 40) {
    return {
      pct,
      slabLabel: '40% Tier',
      marksLabel: '5 Marks',
      tone: 'amber',
      nextMilestoneLabel: '50% (15 Marks)',
      nextMilestoneAmount: th50,
      amountNeededForNext: Math.max(0, th50 - achievedSales),
    };
  }

  return {
    pct,
    slabLabel: 'Below 40%',
    marksLabel: '0 Marks',
    tone: 'rose',
    nextMilestoneLabel: '40% (5 Marks)',
    nextMilestoneAmount: th40,
    amountNeededForNext: Math.max(0, th40 - achievedSales),
  };
}
