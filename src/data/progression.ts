import type { DetectiveRank, Achievement } from '../types/game';

// ============================================================
// Detective Ranks & XP Thresholds
// ============================================================

export interface RankInfo {
  rank: DetectiveRank;
  minXP: number;
  maxXP: number;
  badge: string;
  color: string;
  description: string;
  unlockedDistricts: string[];
}

export const RANKS: RankInfo[] = [
  {
    rank: 'Cadet Detective',
    minXP: 0,
    maxXP: 200,
    badge: '🔍',
    color: '#7a7a9a',
    description: 'Fresh out of the academy. Learning the ropes.',
    unlockedDistricts: ['downtown'],
  },
  {
    rank: 'Junior Detective',
    minXP: 200,
    maxXP: 500,
    badge: '🕵️',
    color: '#3a7bd5',
    description: 'Handling solo cases. Building a reputation.',
    unlockedDistricts: ['downtown', 'university'],
  },
  {
    rank: 'Investigator',
    minXP: 500,
    maxXP: 1000,
    badge: '⚖️',
    color: '#2d9e5f',
    description: 'Trusted with complex cases. Known across the city.',
    unlockedDistricts: ['downtown', 'university', 'harbor'],
  },
  {
    rank: 'Senior Investigator',
    minXP: 1000,
    maxXP: 2000,
    badge: '🏅',
    color: '#c9a84c',
    description: 'Elite status. Intermediate crimes are your specialty.',
    unlockedDistricts: ['downtown', 'university', 'harbor', 'hospital'],
  },
  {
    rank: 'Lead Detective',
    minXP: 2000,
    maxXP: 3500,
    badge: '⭐',
    color: '#c9a84c',
    description: 'Leading a team. Taking on organized crime.',
    unlockedDistricts: ['downtown', 'university', 'harbor', 'hospital', 'airport'],
  },
  {
    rank: 'Chief Inspector',
    minXP: 3500,
    maxXP: 5500,
    badge: '🌟',
    color: '#e8a020',
    description: 'Commanding respect citywide. Cracking major conspiracies.',
    unlockedDistricts: ['downtown', 'university', 'harbor', 'hospital', 'airport', 'industrial'],
  },
  {
    rank: 'Crime Branch Head',
    minXP: 5500,
    maxXP: 8000,
    badge: '💎',
    color: '#cc3333',
    description: 'Heading the elite crime branch. International cases.',
    unlockedDistricts: ['downtown', 'university', 'harbor', 'hospital', 'airport', 'industrial', 'luxury'],
  },
  {
    rank: 'Legendary Detective',
    minXP: 8000,
    maxXP: Infinity,
    badge: '🦅',
    color: '#ffd700',
    description: 'A legend in Ravenwood City. The Shadow Syndicate trembles.',
    unlockedDistricts: ['downtown', 'university', 'harbor', 'hospital', 'airport', 'industrial', 'luxury', 'forest', 'underground'],
  },
];

export function getRankForXP(xp: number): RankInfo {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXP) return RANKS[i];
  }
  return RANKS[0];
}

export function getNextRank(currentRank: DetectiveRank): RankInfo | null {
  const idx = RANKS.findIndex(r => r.rank === currentRank);
  if (idx === -1 || idx === RANKS.length - 1) return null;
  return RANKS[idx + 1];
}

// ============================================================
// Achievements
// ============================================================

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_solve', title: 'First Collar', description: 'Solve your very first case.', icon: '🔍' },
  { id: 'no_hints', title: 'Pure Instinct', description: 'Solve a case without using any hints.', icon: '🧠' },
  { id: 'speed_solve', title: 'Lightning Detective', description: 'Solve a case in under 5 minutes.', icon: '⚡' },
  { id: 'five_cases', title: 'On a Roll', description: 'Solve 5 cases total.', icon: '🎯' },
  { id: 'ten_cases', title: 'Veteran Investigator', description: 'Solve 10 cases total.', icon: '🏆' },
  { id: 'perfect_terminal', title: 'SQL Maestro', description: 'Run a query that returns the exact answer first try.', icon: '💻' },
  { id: 'evidence_hoarder', title: 'Evidence Hoarder', description: 'Unlock all evidence in a case.', icon: '🗃️' },
  { id: 'interrogator', title: 'The Interrogator', description: 'Complete all suspect dialogues in one case.', icon: '💬' },
  { id: 'rank_up', title: 'Moving Up', description: 'Earn your first promotion.', icon: '📈' },
  { id: 'legendary', title: 'Legend of Ravenwood', description: 'Reach Legendary Detective rank.', icon: '🦅' },
  { id: 'join_master', title: 'Join Master', description: 'Successfully use JOIN in 10 different cases.', icon: '🔗' },
  { id: 'cte_wizard', title: 'CTE Wizard', description: 'Solve a case using a CTE.', icon: '🧙' },
  { id: 'conspiracy', title: 'Shadow Unveiled', description: 'Uncover the Shadow Syndicate connection.', icon: '🕳️' },
  { id: 'night_owl', title: 'Night Owl', description: 'Solve a case after midnight (local time).', icon: '🦉' },
  { id: 'streak_5', title: '5-Day Streak', description: 'Solve at least one case for 5 consecutive days.', icon: '🔥' },
];
