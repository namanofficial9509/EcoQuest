export type RewardCategory =
  | 'All Rewards'
  | 'Vouchers'
  | 'Eco Gear'
  | 'Certificates'
  | 'Badges'
  | 'Digital Rewards';

export type RewardSortOption = 'Popular' | 'Lowest EP' | 'Highest EP' | 'Name';

export interface RewardItem {
  id: string;
  title: string;
  cost: number;
  category: Exclude<RewardCategory, 'All Rewards'>;
  popularity: number;
  tag?: string;
  description: string;
  artType:
    | 'nursery-voucher'
    | 'metro-pass'
    | 'plant-tree'
    | 'tshirt'
    | 'certificate'
    | 'gardening-kit'
    | 'bottle'
    | 'solar-charger';
}

export interface RedemptionRecord {
  id: string;
  title: string;
  date: string;
  cost: number;
  icon: 'plant' | 'cert' | 'gift' | 'zap';
}

export interface RewardBadge {
  id: string;
  title: string;
  requirement: string;
  requiredCount: number;
  icon: 'leaf' | 'gift' | 'star' | 'crown';
  gradient: string;
  ring: string;
}

export const REWARD_CATEGORIES: RewardCategory[] = [
  'All Rewards',
  'Vouchers',
  'Eco Gear',
  'Certificates',
  'Badges',
  'Digital Rewards',
];

export const REWARD_SORT_OPTIONS: RewardSortOption[] = [
  'Popular',
  'Lowest EP',
  'Highest EP',
  'Name',
];

export const REWARDS_CATALOG: RewardItem[] = [
  {
    id: 'nursery-voucher',
    title: 'Local Nursery Voucher (₹250)',
    cost: 400,
    category: 'Vouchers',
    popularity: 98,
    description: 'Redeem ₹250 off native saplings, pots, or organic compost at partner nurseries.',
    artType: 'nursery-voucher',
  },
  {
    id: 'delhi-metro-pass',
    title: 'Delhi Metro / EV Pass (₹150)',
    cost: 500,
    category: 'Vouchers',
    popularity: 95,
    description: 'Green commute credit valid on Delhi Metro and partner EV rides.',
    artType: 'metro-pass',
  },
  {
    id: 'plant-tree-name',
    title: 'Plant a Tree (in Your Name)',
    cost: 300,
    category: 'Digital Rewards',
    popularity: 99,
    tag: 'Impact Reward',
    description: 'We plant and geotag a native tree in Delhi NCR dedicated in your name.',
    artType: 'plant-tree',
  },
  {
    id: 'ecoquest-tshirt',
    title: 'EcoQuest T-Shirt',
    cost: 1200,
    category: 'Eco Gear',
    popularity: 88,
    description: 'Soft organic cotton tee printed with the official EcoQuest crest.',
    artType: 'tshirt',
  },
  {
    id: 'impact-certificate',
    title: 'Impact Certificate',
    cost: 200,
    category: 'Certificates',
    popularity: 92,
    description: 'Downloadable verified Certificate of Environmental Impact.',
    artType: 'certificate',
  },
  {
    id: 'home-gardening-kit',
    title: 'Home Gardening Kit',
    cost: 800,
    category: 'Eco Gear',
    popularity: 84,
    description: 'Includes 3 terracotta pots, organic seeds, soil mix, and steel hand trowel.',
    artType: 'gardening-kit',
  },
  {
    id: 'eco-friendly-bottle',
    title: 'Eco-Friendly Bottle',
    cost: 1000,
    category: 'Eco Gear',
    popularity: 86,
    description: 'Insulated stainless steel EcoQuest bottle crafted to replace single-use plastic.',
    artType: 'bottle',
  },
  {
    id: 'solar-portable-charger',
    title: 'Solar Portable Charger',
    cost: 3000,
    category: 'Digital Rewards',
    popularity: 79,
    description: 'Compact foldable monocrystalline solar charger for outdoor drives.',
    artType: 'solar-charger',
  },
];

export const INITIAL_REDEMPTIONS: RedemptionRecord[] = [
  {
    id: 'r1',
    title: 'Local Nursery Sapling Pass',
    date: '20 Dec 2026',
    cost: 150,
    icon: 'plant',
  },
  {
    id: 'r2',
    title: 'Impact Certificate',
    date: '12 Dec 2026',
    cost: 100,
    icon: 'cert',
  },
];

export const REWARD_BADGES: RewardBadge[] = [
  {
    id: 'redeemer',
    title: 'Redeemer',
    requirement: '(1st Reward)',
    requiredCount: 1,
    icon: 'leaf',
    gradient: 'from-[#4ade80] via-[#16a34a] to-[#14532d]',
    ring: 'ring-[#bbf7d0]',
  },
  {
    id: 'eco-shopper',
    title: 'Eco Shopper',
    requirement: '(3 Rewards)',
    requiredCount: 3,
    icon: 'gift',
    gradient: 'from-[#a3e635] via-[#22c55e] to-[#0f766e]',
    ring: 'ring-[#d9f99d]',
  },
  {
    id: 'impact-hero',
    title: 'Impact Hero',
    requirement: '(5 Rewards)',
    requiredCount: 5,
    icon: 'star',
    gradient: 'from-[#fde047] via-[#f59e0b] to-[#b45309]',
    ring: 'ring-[#fef08a]',
  },
  {
    id: 'green-patron',
    title: 'Green Patron',
    requirement: '(10 Rewards)',
    requiredCount: 10,
    icon: 'crown',
    gradient: 'from-[#fb923c] via-[#f59e0b] to-[#9a3412]',
    ring: 'ring-[#fed7aa]',
  },
];
