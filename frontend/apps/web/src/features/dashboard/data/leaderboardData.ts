export type LeaderboardCategory =
  | 'Overall'
  | 'Plantation'
  | 'Cleanup'
  | 'Maintenance'
  | 'Verification'
  | 'Awareness';

export type LeaderboardTimeframe = 'This Week' | 'This Month' | 'All Time';
export type LeaderboardAccountType = 'Individuals' | 'Organizations';

export interface LeaderboardRow {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  levelNumber: number;
  levelTitle: string;
  levelBadgeTone: 'purple' | 'blue' | 'green' | 'amber';
  primaryImpact: string;
  primaryImpactIcon: 'tree' | 'cleanup' | 'care' | 'building';
  co2Kg: number;
  ecoPoints: number;
  zone: string;
  isCurrentUser?: boolean;
  categoryMultipliers: Record<LeaderboardCategory, number>;
}

export const LEADERBOARD_CATEGORIES: LeaderboardCategory[] = [
  'Overall',
  'Plantation',
  'Cleanup',
  'Maintenance',
  'Verification',
  'Awareness',
];

export const LEADERBOARD_TIMEFRAMES: LeaderboardTimeframe[] = [
  'This Week',
  'This Month',
  'All Time',
];

export const LEADERBOARD_LOCATIONS = [
  'Delhi NCR',
  'South Delhi',
  'North Delhi',
  'West Delhi',
  'Central Delhi',
];

export const TIMEFRAME_FACTOR: Record<LeaderboardTimeframe, number> = {
  'This Week': 1,
  'This Month': 2.4,
  'All Time': 5.2,
};

export const INDIVIDUAL_LEADERBOARD: LeaderboardRow[] = [
  {
    id: 'aditi',
    name: 'Aditi Sharma',
    initials: 'AS',
    avatarBg: 'from-[#8b5cf6] to-[#5b21b6]',
    levelNumber: 6,
    levelTitle: 'EcoChampion',
    levelBadgeTone: 'purple',
    primaryImpact: '52 Trees',
    primaryImpactIcon: 'tree',
    co2Kg: 210,
    ecoPoints: 4320,
    zone: 'South Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.56,
      Cleanup: 0.28,
      Maintenance: 0.34,
      Verification: 0.16,
      Awareness: 0.14,
    },
  },
  {
    id: 'rohan',
    name: 'Rohan Verma',
    initials: 'RV',
    avatarBg: 'from-[#0284c7] to-[#0369a1]',
    levelNumber: 5,
    levelTitle: 'Green Leader',
    levelBadgeTone: 'blue',
    primaryImpact: '12 Cleanups',
    primaryImpactIcon: 'cleanup',
    co2Kg: 196,
    ecoPoints: 3980,
    zone: 'North Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.32,
      Cleanup: 0.49,
      Maintenance: 0.26,
      Verification: 0.19,
      Awareness: 0.15,
    },
  },
  {
    id: 'priya',
    name: 'Priya Mehta',
    initials: 'PM',
    avatarBg: 'from-[#2563eb] to-[#1e40af]',
    levelNumber: 5,
    levelTitle: 'Green Leader',
    levelBadgeTone: 'blue',
    primaryImpact: '14 Care Tasks',
    primaryImpactIcon: 'care',
    co2Kg: 174,
    ecoPoints: 3650,
    zone: 'West Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.35,
      Cleanup: 0.24,
      Maintenance: 0.5,
      Verification: 0.22,
      Awareness: 0.16,
    },
  },
  {
    id: 'naman',
    name: 'Naman Kumar Singh',
    initials: 'NS',
    avatarBg: 'from-[#16a34a] to-[#065f46]',
    levelNumber: 4,
    levelTitle: 'EcoExplorer',
    levelBadgeTone: 'green',
    primaryImpact: '18 Trees',
    primaryImpactIcon: 'tree',
    co2Kg: 64,
    ecoPoints: 2150,
    zone: 'South Delhi',
    isCurrentUser: true,
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.58,
      Cleanup: 0.3,
      Maintenance: 0.38,
      Verification: 0.24,
      Awareness: 0.2,
    },
  },
  {
    id: 'kunal',
    name: 'Kunal Yadav',
    initials: 'KY',
    avatarBg: 'from-[#15803d] to-[#14532d]',
    levelNumber: 4,
    levelTitle: 'EcoExplorer',
    levelBadgeTone: 'green',
    primaryImpact: '17 Trees',
    primaryImpactIcon: 'tree',
    co2Kg: 61,
    ecoPoints: 2080,
    zone: 'North Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.38,
      Cleanup: 0.26,
      Maintenance: 0.32,
      Verification: 0.45,
      Awareness: 0.18,
    },
  },
  {
    id: 'simran',
    name: 'Simran Kaur',
    initials: 'SK',
    avatarBg: 'from-[#059669] to-[#065f46]',
    levelNumber: 4,
    levelTitle: 'EcoExplorer',
    levelBadgeTone: 'green',
    primaryImpact: '16 Trees',
    primaryImpactIcon: 'tree',
    co2Kg: 58,
    ecoPoints: 2030,
    zone: 'Central Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.36,
      Cleanup: 0.22,
      Maintenance: 0.28,
      Verification: 0.24,
      Awareness: 0.38,
    },
  },
  {
    id: 'arjun',
    name: 'Arjun Mishra',
    initials: 'AM',
    avatarBg: 'from-[#d97706] to-[#92400e]',
    levelNumber: 3,
    levelTitle: 'EcoHelper',
    levelBadgeTone: 'amber',
    primaryImpact: '14 Trees',
    primaryImpactIcon: 'tree',
    co2Kg: 51,
    ecoPoints: 1860,
    zone: 'West Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.42,
      Cleanup: 0.3,
      Maintenance: 0.26,
      Verification: 0.2,
      Awareness: 0.17,
    },
  },
  {
    id: 'ishita',
    name: 'Ishita Raj',
    initials: 'IR',
    avatarBg: 'from-[#ca8a04] to-[#854d0e]',
    levelNumber: 3,
    levelTitle: 'EcoHelper',
    levelBadgeTone: 'amber',
    primaryImpact: '13 Trees',
    primaryImpactIcon: 'tree',
    co2Kg: 49,
    ecoPoints: 1720,
    zone: 'Central Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.4,
      Cleanup: 0.28,
      Maintenance: 0.3,
      Verification: 0.18,
      Awareness: 0.24,
    },
  },
];

export const ORGANIZATION_LEADERBOARD: LeaderboardRow[] = [
  {
    id: 'org-greenearth',
    name: 'GreenEarth Foundation',
    initials: 'GE',
    avatarBg: 'from-[#15803d] to-[#064e3b]',
    levelNumber: 8,
    levelTitle: 'EcoPartner',
    levelBadgeTone: 'purple',
    primaryImpact: '420 Trees',
    primaryImpactIcon: 'building',
    co2Kg: 1680,
    ecoPoints: 18400,
    zone: 'South Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.55,
      Cleanup: 0.3,
      Maintenance: 0.35,
      Verification: 0.22,
      Awareness: 0.28,
    },
  },
  {
    id: 'org-igdtu',
    name: 'IGDTU Eco Club',
    initials: 'IE',
    avatarBg: 'from-[#0284c7] to-[#075985]',
    levelNumber: 7,
    levelTitle: 'Campus Leader',
    levelBadgeTone: 'blue',
    primaryImpact: '280 Trees',
    primaryImpactIcon: 'building',
    co2Kg: 1120,
    ecoPoints: 14250,
    zone: 'Central Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.42,
      Cleanup: 0.34,
      Maintenance: 0.32,
      Verification: 0.24,
      Awareness: 0.46,
    },
  },
  {
    id: 'org-yamuna',
    name: 'CleanYamuna Collective',
    initials: 'CY',
    avatarBg: 'from-[#0d9488] to-[#115e59]',
    levelNumber: 6,
    levelTitle: 'River Guardian',
    levelBadgeTone: 'green',
    primaryImpact: '34 Cleanups',
    primaryImpactIcon: 'cleanup',
    co2Kg: 980,
    ecoPoints: 11920,
    zone: 'North Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.24,
      Cleanup: 0.58,
      Maintenance: 0.36,
      Verification: 0.26,
      Awareness: 0.22,
    },
  },
  {
    id: 'org-dwarka',
    name: 'Dwarka Green RWA',
    initials: 'DG',
    avatarBg: 'from-[#d97706] to-[#92400e]',
    levelNumber: 5,
    levelTitle: 'Civic Champion',
    levelBadgeTone: 'amber',
    primaryImpact: '165 Care Tasks',
    primaryImpactIcon: 'care',
    co2Kg: 740,
    ecoPoints: 9640,
    zone: 'West Delhi',
    categoryMultipliers: {
      Overall: 1,
      Plantation: 0.38,
      Cleanup: 0.32,
      Maintenance: 0.54,
      Verification: 0.28,
      Awareness: 0.25,
    },
  },
];

export const CATEGORY_LEADERS = [
  {
    category: 'Plantation' as LeaderboardCategory,
    label: 'Plantation',
    leader: 'Aditi Sharma',
    initials: 'AS',
    avatarBg: 'from-[#8b5cf6] to-[#5b21b6]',
    points: 2400,
  },
  {
    category: 'Cleanup' as LeaderboardCategory,
    label: 'Cleanups',
    leader: 'Rohan Verma',
    initials: 'RV',
    avatarBg: 'from-[#0284c7] to-[#0369a1]',
    points: 1950,
  },
  {
    category: 'Maintenance' as LeaderboardCategory,
    label: 'Maintenance',
    leader: 'Priya Mehta',
    initials: 'PM',
    avatarBg: 'from-[#2563eb] to-[#1e40af]',
    points: 1820,
  },
  {
    category: 'Verification' as LeaderboardCategory,
    label: 'Verification',
    leader: 'Kunal Yadav',
    initials: 'KY',
    avatarBg: 'from-[#15803d] to-[#14532d]',
    points: 940,
  },
  {
    category: 'Awareness' as LeaderboardCategory,
    label: 'Awareness',
    leader: 'Simran Kaur',
    initials: 'SK',
    avatarBg: 'from-[#059669] to-[#065f46]',
    points: 780,
  },
];

export const WEEKLY_CHALLENGE = {
  title: "This Week's Challenge",
  description: 'Contribute to plant the most trees this week and climb the leaderboard!',
  treesProgress: 8,
  challengeRank: 6,
  timeLeft: '3 days left',
  bonusText: 'Top 10 get bonus +500 EP',
};
