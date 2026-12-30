export type OpportunityCategory = 'All' | 'Plantation' | 'Maintenance' | 'Verification';

export interface DashboardStat {
  id: string;
  value: string;
  label: string;
  icon: 'leaf' | 'tree' | 'check' | 'co2';
  accentClass: string;
  iconBgClass: string;
  iconColorClass: string;
}

export interface DashboardOpportunity {
  id: string;
  title: string;
  location: string;
  points: number;
  category: Exclude<OpportunityCategory, 'All'>;
  badgeLabel: string;
  badgeIcon: 'waves' | 'droplet' | 'search' | 'sprout';
  image: string;
  alt: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  initials: string;
  avatarBg: string;
  points: number;
  delta?: string;
  isCurrentUser?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  icon: 'leaf' | 'tree' | 'recycle' | 'users' | 'star';
  ringClass: string;
  bgClass: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  unread: boolean;
}

export const CURRENT_USER = {
  fullName: 'Naman Kumar Singh',
  firstName: 'Naman',
  initials: 'NS',
  title: 'EcoExplorer',
  level: 4,
  xp: 1350,
  xpMax: 2000,
  streakDays: 6,
  ecoPoints: 2150,
  multiplier: '1.2x Point Multiplier Active',
};

export const DASHBOARD_STATS: DashboardStat[] = [
  {
    id: 'ecopoints',
    value: '2,150',
    label: 'EcoPoints',
    icon: 'leaf',
    accentClass: 'border-b-[#f59e0b]',
    iconBgClass: 'bg-[#fef3c7]',
    iconColorClass: 'text-[#d97706]',
  },
  {
    id: 'trees',
    value: '18',
    label: 'Trees Planted',
    icon: 'tree',
    accentClass: 'border-b-[#22c55e]',
    iconBgClass: 'bg-[#dcfce7]',
    iconColorClass: 'text-[#16a34a]',
  },
  {
    id: 'quests',
    value: '7',
    label: 'Quests Completed',
    icon: 'check',
    accentClass: 'border-b-[#3b82f6]',
    iconBgClass: 'bg-[#dbeafe]',
    iconColorClass: 'text-[#2563eb]',
  },
  {
    id: 'co2',
    value: '64 kg',
    label: 'CO₂ Reduced',
    icon: 'co2',
    accentClass: 'border-b-[#14b8a6]',
    iconBgClass: 'bg-[#ccfbf1]',
    iconColorClass: 'text-[#0d9488]',
  },
];

export const RECOMMENDED_OPPORTUNITIES: DashboardOpportunity[] = [
  {
    id: 'yamuna-cleanup',
    title: 'Yamuna Lake Cleanup',
    location: 'Wazirabad, Delhi',
    points: 150,
    category: 'Maintenance',
    badgeLabel: 'Cleanup',
    badgeIcon: 'waves',
    image: '/images/opp-lake-cleanup.jpg',
    alt: 'Volunteer removing plastic bottle from lake shoreline',
  },
  {
    id: 'water-8-trees',
    title: 'Water 8 Trees',
    location: 'Punjabi Bagh, Delhi',
    points: 40,
    category: 'Maintenance',
    badgeLabel: 'Maintenance',
    badgeIcon: 'droplet',
    image: '/images/opp-tree-plantation.jpg',
    alt: 'Hands caring for a young green sapling in soil',
  },
  {
    id: 'inspect-neem',
    title: 'Inspection 10 Neem Trees',
    location: 'Green Park, Delhi',
    points: 15,
    category: 'Verification',
    badgeLabel: 'Inspection',
    badgeIcon: 'search',
    image: '/images/opp-waste-recycling.jpg',
    alt: 'Eco verification and green site inspection',
  },
  {
    id: 'ridge-saplings',
    title: 'Plant 12 Native Saplings',
    location: 'Central Ridge, Delhi',
    points: 120,
    category: 'Plantation',
    badgeLabel: 'Plantation',
    badgeIcon: 'sprout',
    image: '/images/opp-tree-plantation.jpg',
    alt: 'Planting native saplings along a park trail',
  },
  {
    id: 'park-photo-audit',
    title: 'Verify Park Plantation',
    location: 'Lodhi Colony, Delhi',
    points: 35,
    category: 'Verification',
    badgeLabel: 'Verification',
    badgeIcon: 'search',
    image: '/images/green-movement-bg.jpg',
    alt: 'Lush green park verification audit',
  },
  {
    id: 'community-nursery',
    title: 'Community Nursery Drive',
    location: 'Dwarka Sector 10, Delhi',
    points: 90,
    category: 'Plantation',
    badgeLabel: 'Plantation',
    badgeIcon: 'sprout',
    image: '/images/opp-waste-recycling.jpg',
    alt: 'Community nursery plantation and composting',
  },
];

export const LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  { rank: 1, name: 'Aditi Sharma', initials: 'AS', avatarBg: 'from-[#10b981] to-[#047857]', points: 4320 },
  { rank: 2, name: 'Rohan Verma', initials: 'RV', avatarBg: 'from-[#0ea5e9] to-[#0369a1]', points: 3980 },
  { rank: 3, name: 'Priya Mehta', initials: 'PM', avatarBg: 'from-[#8b5cf6] to-[#6d28d9]', points: 3650 },
  {
    rank: 4,
    name: 'Naman Kumar Singh',
    initials: 'NS',
    avatarBg: 'from-[#16a34a] to-[#064e3b]',
    points: 2150,
    delta: '+2',
    isCurrentUser: true,
  },
  { rank: 5, name: 'Kabir Desai', initials: 'KD', avatarBg: 'from-[#f59e0b] to-[#b45309]', points: 1940 },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'first-action',
    title: 'First Action',
    description: 'Completed your very first verified eco activity.',
    unlocked: true,
    icon: 'leaf',
    ringClass: 'ring-[#4ade80]',
    bgClass: 'from-[#22c55e] to-[#15803d]',
  },
  {
    id: 'tree-planter',
    title: 'Tree Planter',
    description: 'Planted 10 or more native saplings in your city.',
    unlocked: true,
    icon: 'tree',
    ringClass: 'ring-[#fde047]',
    bgClass: 'from-[#facc15] to-[#ca8a04]',
  },
  {
    id: 'eco-helper',
    title: 'EcoHelper',
    description: 'Supported 5 recycling or cleanup initiatives.',
    unlocked: true,
    icon: 'recycle',
    ringClass: 'ring-[#c084fc]',
    bgClass: 'from-[#a855f7] to-[#6b21a8]',
  },
  {
    id: 'community',
    title: 'Community',
    description: 'Collaborate on 3 community-led projects to unlock.',
    unlocked: false,
    icon: 'users',
    ringClass: 'ring-[#cbd5e1]',
    bgClass: 'from-[#e2e8f0] to-[#cbd5e1]',
  },
  {
    id: 'rising-star',
    title: 'Rising Star',
    description: 'Reach Top 3 on the monthly city leaderboard to unlock.',
    unlocked: false,
    icon: 'star',
    ringClass: 'ring-[#cbd5e1]',
    bgClass: 'from-[#e2e8f0] to-[#cbd5e1]',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Your Yamuna cleanup photo verification is approved (+150 EP).',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 'n2',
    title: '2x Weekend XP boost is active for all plantation quests.',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Aditi Sharma invited you to Green Park Watering Drive.',
    time: 'Yesterday',
    unread: false,
  },
];
