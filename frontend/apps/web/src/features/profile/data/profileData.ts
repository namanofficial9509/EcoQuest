export type ProfileTab =
  | 'overview'
  | 'activity'
  | 'projects'
  | 'ecoworld'
  | 'badges'
  | 'contributions';

export type AnalyticsPeriod = 'This Month' | 'Last 6 Months' | 'This Year';

export interface ProfileState {
  fullName: string;
  bio: string;
  location: string;
  joinedLabel: string;
  followers: number;
  following: number;
}

export const INITIAL_PROFILE: ProfileState = {
  fullName: 'Naman Kumar Singh',
  bio: 'Builder at EcoQuest ♻️',
  location: 'Delhi, India',
  joinedLabel: 'April 2026',
  followers: 128,
  following: 94,
};

export const PROFILE_BADGES = [
  {
    id: 'first-action',
    title: 'First Action',
    description: 'Completed your first verified environmental task.',
    unlocked: true,
    icon: 'leaf' as const,
    bgClass: 'from-[#22c55e] to-[#15803d]',
    ringClass: 'ring-[#bbf7d0]',
  },
  {
    id: 'tree-planter',
    title: 'Tree Planter',
    description: 'Planted 10+ native saplings with verified checks.',
    unlocked: true,
    icon: 'sprout' as const,
    bgClass: 'from-[#facc15] to-[#ca8a04]',
    ringClass: 'ring-[#fde68a]',
  },
  {
    id: 'river-protector',
    title: 'River Protector',
    description: 'Contributed to restoring local river & lake segments.',
    unlocked: true,
    icon: 'droplet' as const,
    bgClass: 'from-[#38bdf8] to-[#0284c7]',
    ringClass: 'ring-[#bae6fd]',
  },
  {
    id: 'eco-helper',
    title: 'EcoHelper',
    description: 'Completed 5 verified recycling or maintenance quests.',
    unlocked: true,
    icon: 'recycle' as const,
    bgClass: 'from-[#a855f7] to-[#6d28d9]',
    ringClass: 'ring-[#ddd6fe]',
  },
  {
    id: 'community-hero',
    title: 'Community Hero',
    description: 'Collaborated across 3+ community eco initiatives.',
    unlocked: true,
    icon: 'users' as const,
    bgClass: 'from-[#fb7185] to-[#be123c]',
    ringClass: 'ring-[#fecdd3]',
  },
  {
    id: 'rising-star',
    title: 'Rising Star',
    description: 'Reach Top 3 on the city leaderboard to unlock.',
    unlocked: false,
    icon: 'star' as const,
    bgClass: 'from-[#fb923c] to-[#d97706]',
    ringClass: 'ring-[#fed7aa]',
  },
];

export const ANALYTICS_DATA: Record<
  AnalyticsPeriod,
  {
    bars: Array<{ label: string; value: number }>;
    breakdown: Array<{ id: 'trees' | 'cleanups' | 'recycling' | 'awareness'; label: string; value: string }>;
  }
> = {
  'This Month': {
    bars: [
      { label: 'Jul', value: 12 },
      { label: 'Aug', value: 18 },
      { label: 'Sep', value: 25 },
      { label: 'Oct', value: 31 },
      { label: 'Nov', value: 38 },
      { label: 'Dec', value: 46 },
    ],
    breakdown: [
      { id: 'trees', label: 'Trees', value: '+8' },
      { id: 'cleanups', label: 'Cleanups', value: '+2' },
      { id: 'recycling', label: 'Recycling', value: '+12 kg' },
      { id: 'awareness', label: 'Awareness', value: '+3' },
    ],
  },
  'Last 6 Months': {
    bars: [
      { label: 'Jul', value: 16 },
      { label: 'Aug', value: 22 },
      { label: 'Sep', value: 29 },
      { label: 'Oct', value: 34 },
      { label: 'Nov', value: 41 },
      { label: 'Dec', value: 50 },
    ],
    breakdown: [
      { id: 'trees', label: 'Trees', value: '+18' },
      { id: 'cleanups', label: 'Cleanups', value: '+5' },
      { id: 'recycling', label: 'Recycling', value: '+42 kg' },
      { id: 'awareness', label: 'Awareness', value: '+4' },
    ],
  },
  'This Year': {
    bars: [
      { label: 'Q1', value: 18 },
      { label: 'Q2', value: 30 },
      { label: 'Q3', value: 42 },
      { label: 'Q4', value: 54 },
    ],
    breakdown: [
      { id: 'trees', label: 'Trees', value: '+18' },
      { id: 'cleanups', label: 'Cleanups', value: '+6' },
      { id: 'recycling', label: 'Recycling', value: '+42 kg' },
      { id: 'awareness', label: 'Awareness', value: '+6' },
    ],
  },
};

export const PROFILE_ACTIVITIES = [
  {
    id: 'act-1',
    icon: 'sprout' as const,
    title: 'Updated progress: Plant 5 Trees',
    location: 'Green Park Community',
    timeAgo: '2 hours ago',
    pointsLabel: '+20 EP',
  },
  {
    id: 'act-2',
    icon: 'recycle' as const,
    title: 'Completed: Recycle 10 kg Waste',
    location: 'Punjabi Bagh, Delhi',
    timeAgo: '1 day ago',
    pointsLabel: '+50 EP',
  },
  {
    id: 'act-3',
    icon: 'droplet' as const,
    title: 'Joined: Yamuna Lake Cleanup Drive',
    location: 'Wazirabad, Delhi',
    timeAgo: '2 days ago',
    pointsLabel: '+100 EP',
  },
];

export const PROFILE_PROJECTS = [
  {
    id: 'pp-1',
    title: 'Plant 5 Trees in Your Local Area',
    role: 'Initiator',
    location: 'Green Park Community, Delhi',
    progress: '3 / 5 Trees (60%)',
    status: 'In Progress',
    route: '/app/projects/manage/plantation',
    image: '/images/opp-tree-plantation.jpg',
  },
  {
    id: 'pp-2',
    title: 'Yamuna Lake Cleanup Drive',
    role: 'Contributor',
    location: 'Wazirabad, Delhi',
    progress: '60% Event Progress',
    status: 'Active',
    route: '/app/projects/manage/cleanup',
    image: '/images/opp-lake-cleanup.jpg',
  },
  {
    id: 'pp-3',
    title: 'Water 8 Saplings (Maintenance)',
    role: 'Contributor',
    location: 'Punjabi Bagh, Delhi',
    progress: '6 / 8 Saplings',
    status: 'Maintenance',
    route: '/app/projects/manage/watering',
    image: '/images/green-movement-bg.jpg',
  },
];

export const PROFILE_STREAK_DAYS = [
  { day: 'Mon', done: true },
  { day: 'Tue', done: true },
  { day: 'Wed', done: true },
  { day: 'Thu', done: true },
  { day: 'Fri', done: true },
  { day: 'Sat', done: false },
  { day: 'Sun', done: false },
];
