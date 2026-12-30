export type QuestStatus = 'in_progress' | 'pending_verification' | 'completed';
export type QuestFilterTab = 'all' | QuestStatus;
export type QuestRole = 'Initiator' | 'Contributor' | 'Verifier';
export type ContributionTimeframe = 'This Month' | 'This Week' | 'All Time';

export interface QuestItem {
  id: string;
  title: string;
  role: QuestRole;
  roleIcon: 'sprout' | 'droplet' | 'users' | 'search';
  status: QuestStatus;
  statusLabel: string;
  location: string;
  dateLabel: string;
  isUrgent?: boolean;
  progressCurrent: number;
  progressTotal: number;
  progressUnit: string; // e.g. "Trees", "Saplings", "% Completed", "Peer Audits Complete"
  progressText?: string; // custom override when needed
  rewardHeadline: string;
  rewardSubtext?: string;
  rewardPoints: number;
  actionType: 'update' | 'review' | 'completed';
  image: string;
  imageClass?: string;
  alt: string;
  description?: string;
  peerVerificationNote?: string;
}

export const INITIAL_QUESTS: QuestItem[] = [
  {
    id: 'plant-5-trees',
    title: 'Plant 5 Trees in Your Local Area',
    role: 'Initiator',
    roleIcon: 'sprout',
    status: 'in_progress',
    statusLabel: 'In Progress',
    location: 'Green Park Community',
    dateLabel: 'Due in 3 days',
    progressCurrent: 3,
    progressTotal: 5,
    progressUnit: 'Trees',
    rewardHeadline: '+100 EcoPoints',
    rewardSubtext: 'on completion',
    rewardPoints: 100,
    actionType: 'update',
    image: '/images/opp-tree-plantation.jpg',
    alt: 'Hands planting a green sapling in rich soil',
  },
  {
    id: 'water-8-saplings',
    title: 'Water 8 Saplings (Maintenance)',
    role: 'Contributor',
    roleIcon: 'droplet',
    status: 'in_progress',
    statusLabel: 'In Progress',
    location: 'Punjabi Bagh, Delhi',
    dateLabel: 'Due in 2 days',
    isUrgent: true,
    progressCurrent: 6,
    progressTotal: 8,
    progressUnit: 'Saplings',
    rewardHeadline: '+40 EcoPoints',
    rewardSubtext: '(+5 per sapling)',
    rewardPoints: 5,
    actionType: 'update',
    image: '/images/green-movement-bg.jpg',
    imageClass: 'object-right',
    alt: 'Watering newly planted saplings in sunlight',
  },
  {
    id: 'yamuna-lake-cleanup',
    title: 'Yamuna Lake Cleanup Drive',
    role: 'Contributor',
    roleIcon: 'users',
    status: 'in_progress',
    statusLabel: 'In Progress',
    location: 'Wazirabad, Delhi',
    dateLabel: '31 Dec',
    progressCurrent: 60,
    progressTotal: 100,
    progressUnit: '% Completed',
    rewardHeadline: '+150 EcoPoints',
    rewardSubtext: 'on completion',
    rewardPoints: 150,
    actionType: 'update',
    image: '/images/opp-lake-cleanup.jpg',
    alt: 'Volunteer picking plastic bottle from Yamuna shoreline',
  },
  {
    id: 'verify-plantation-photo',
    title: 'Verify Plantation Photo',
    role: 'Verifier',
    roleIcon: 'search',
    status: 'pending_verification',
    statusLabel: 'Pending Verification',
    location: 'Rohini, Delhi',
    dateLabel: 'Submitted 2 days ago',
    progressCurrent: 0,
    progressTotal: 2,
    progressUnit: 'Peer Audits Complete',
    peerVerificationNote: 'Your peer verification is under review (separate from on-site inspection).',
    rewardHeadline: '+15 EcoPoints',
    rewardSubtext: 'upon approval',
    rewardPoints: 15,
    actionType: 'review',
    image: '/images/collective-impact-bg.jpg',
    imageClass: 'object-left scale-[1.85] origin-left',
    alt: 'Remote peer verification of plantation photo',
  },
  {
    id: 'campus-green-drive',
    title: 'Campus Green Drive',
    role: 'Contributor',
    roleIcon: 'users',
    status: 'completed',
    statusLabel: 'Completed',
    location: 'IGDTU, Delhi',
    dateLabel: 'Completed on 20 Dec',
    progressCurrent: 10,
    progressTotal: 10,
    progressUnit: 'Trees',
    description: 'Planted 10 trees with the community.',
    rewardHeadline: '+100 EcoPoints',
    rewardPoints: 100,
    actionType: 'completed',
    image: '/images/opp-tree-plantation.jpg',
    alt: 'Completed community tree plantation drive at campus',
  },
];

export const CONTRIBUTION_BY_TIMEFRAME: Record<
  ContributionTimeframe,
  { ecoPoints: number; treesPlanted: number; co2Kg: number; questsCompleted: number }
> = {
  'This Month': { ecoPoints: 2150, treesPlanted: 18, co2Kg: 64, questsCompleted: 7 },
  'This Week': { ecoPoints: 480, treesPlanted: 5, co2Kg: 17, questsCompleted: 2 },
  'All Time': { ecoPoints: 6420, treesPlanted: 52, co2Kg: 194, questsCompleted: 24 },
};

export const WEEKLY_STREAK_DAYS = [
  { day: 'Mon', active: true },
  { day: 'Tue', active: true },
  { day: 'Wed', active: true },
  { day: 'Thu', active: true },
  { day: 'Fri', active: true },
  { day: 'Sat', active: false },
  { day: 'Sun', active: false },
];

export const RECENT_ACHIEVEMENTS = [
  {
    id: 'tree-planter',
    title: 'Tree Planter',
    subtitle: 'Planted 10+ trees',
    icon: 'tree' as const,
    bgClass: 'from-[#84cc16] to-[#15803d]',
  },
  {
    id: 'eco-helper',
    title: 'EcoHelper',
    subtitle: 'Completed 5 contributor tasks',
    icon: 'recycle' as const,
    bgClass: 'from-[#4ade80] to-[#0f766e]',
  },
  {
    id: 'community-member',
    title: 'Community Member',
    subtitle: 'Joined 3 community projects',
    icon: 'star' as const,
    bgClass: 'from-[#facc15] to-[#ea580c]',
  },
];
