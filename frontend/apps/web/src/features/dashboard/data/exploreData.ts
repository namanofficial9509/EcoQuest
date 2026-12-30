export type ExploreCategory =
  | 'All Opportunities'
  | 'Plantation'
  | 'Cleanup'
  | 'Maintenance'
  | 'Inspection'
  | 'Awareness';

export type ExploreSortOption = 'Nearest' | 'Highest EP' | 'Most Popular' | 'Soonest';

export interface ExploreOpportunity {
  id: string;
  title: string;
  category: Exclude<ExploreCategory, 'All Opportunities'>;
  location: string;
  zone: string;
  dateLabel: string;
  isUrgent?: boolean;
  description: string;
  joined: number;
  points: number;
  ctaLabel: string;
  primaryCta?: boolean;
  distanceKm: number;
  daysAway: number;
  image: string;
  alt: string;
  mapPos: { x: number; y: number }; // % position on interactive Delhi NCR map view
}

export const EXPLORE_CATEGORIES: ExploreCategory[] = [
  'All Opportunities',
  'Plantation',
  'Cleanup',
  'Maintenance',
  'Inspection',
  'Awareness',
];

export const EXPLORE_LOCATIONS = [
  'Delhi NCR',
  'South Delhi',
  'West Delhi',
  'North Delhi',
  'Central Delhi',
];

export const EXPLORE_SORT_OPTIONS: ExploreSortOption[] = [
  'Nearest',
  'Highest EP',
  'Most Popular',
  'Soonest',
];

export const EXPLORE_OPPORTUNITIES_DATA: ExploreOpportunity[] = [
  {
    id: 'green-park-100-trees',
    title: 'Plant 100 Trees at Green Park',
    category: 'Plantation',
    location: 'Green Park, Delhi',
    zone: 'South Delhi',
    dateLabel: 'Starts 28 Dec',
    description: 'Community plantation drive to increase green cover in the area.',
    joined: 42,
    points: 200,
    ctaLabel: 'Join Drive',
    primaryCta: true,
    distanceKm: 1.8,
    daysAway: 1,
    image: '/images/opp-tree-plantation.jpg',
    alt: 'Hands gently planting a young green sapling in rich soil',
    mapPos: { x: 46, y: 66 },
  },
  {
    id: 'water-8-trees',
    title: 'Water 8 Trees',
    category: 'Maintenance',
    location: 'Punjabi Bagh, Delhi',
    zone: 'West Delhi',
    dateLabel: 'Due in 2 days',
    isUrgent: true,
    description: 'Help maintain newly planted saplings and ensure their healthy growth.',
    joined: 18,
    points: 40,
    ctaLabel: 'Check In & Water',
    distanceKm: 3.1,
    daysAway: 2,
    image: '/images/green-movement-bg.jpg',
    alt: 'Watering newly planted green trees in sunlight',
    mapPos: { x: 28, y: 40 },
  },
  {
    id: 'inspect-10-neem',
    title: 'Inspection: 10 Neem Trees',
    category: 'Inspection',
    location: 'Green Park, Delhi',
    zone: 'South Delhi',
    dateLabel: 'Due in 3 days',
    description: 'Verify healthy growth of newly planted saplings on-site.',
    joined: 12,
    points: 15,
    ctaLabel: 'Inspect On-Site',
    distanceKm: 1.9,
    daysAway: 3,
    image: '/images/collective-impact-bg.jpg',
    alt: 'Checking tree health and foliage growth in park',
    mapPos: { x: 54, y: 74 },
  },
  {
    id: 'yamuna-lake-cleanup',
    title: 'Yamuna Lake Cleanup Drive',
    category: 'Cleanup',
    location: 'Wazirabad, Delhi',
    zone: 'North Delhi',
    dateLabel: '31 Dec',
    description: 'Join the community to clean the lake and restore its ecosystem.',
    joined: 67,
    points: 150,
    ctaLabel: 'Join Drive',
    distanceKm: 6.4,
    daysAway: 4,
    image: '/images/opp-lake-cleanup.jpg',
    alt: 'Volunteer removing plastic bottle from calm lake water',
    mapPos: { x: 64, y: 22 },
  },
  {
    id: 'eco-awareness-workshop',
    title: 'Eco Awareness Workshop',
    category: 'Awareness',
    location: 'IGDTU, Delhi',
    zone: 'Central Delhi',
    dateLabel: '5 Jan',
    description: 'Spread awareness about waste segregation, recycling and sustainable living.',
    joined: 36,
    points: 80,
    ctaLabel: 'Join Workshop',
    distanceKm: 5.2,
    daysAway: 7,
    image: '/images/opp-waste-recycling.jpg',
    alt: 'Eco awareness and sustainable living workshop session',
    mapPos: { x: 62, y: 39 },
  },
  {
    id: 'community-recycling-camp',
    title: 'Community Recycling Camp',
    category: 'Cleanup',
    location: 'Dwarka, Delhi',
    zone: 'West Delhi',
    dateLabel: '7 Jan',
    description: 'Collect and segregate recyclable waste from the community.',
    joined: 29,
    points: 120,
    ctaLabel: 'Join Camp',
    distanceKm: 8.7,
    daysAway: 9,
    image: '/images/opp-waste-recycling.jpg',
    alt: 'Bright green community recycling camp bin',
    mapPos: { x: 18, y: 70 },
  },
];
