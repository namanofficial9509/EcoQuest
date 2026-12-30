import type {
  ExploreOpportunityItem,
  FeatureStripItem,
  HeroStatItem,
  OpportunityCardItem,
  PlatformHighlightItem,
  StepItem,
  TestimonialItem,
} from '../../../types/landing';

export const HERO_STATS: HeroStatItem[] = [
  { id: 'trees', value: 12540, suffix: '+', label: 'Trees Planted', icon: 'tree' },
  { id: 'contributors', value: 8320, suffix: '+', label: 'Contributors', icon: 'users' },
  { id: 'projects', value: 320, suffix: '+', label: 'Active Projects', icon: 'layers' },
];

export const COLLECTIVE_IMPACT_STATS: HeroStatItem[] = [
  { id: 'trees', value: 12540, suffix: '+', label: 'Trees Planted', icon: 'tree' },
  { id: 'contributors', value: 8320, suffix: '+', label: 'Contributors', icon: 'users' },
  { id: 'projects', value: 320, suffix: '+', label: 'Active Projects', icon: 'layers' },
  { id: 'cities', value: 24, suffix: '+', label: 'Cities Covered', icon: 'leaf' },
];

export const FLOATING_OPPORTUNITY_CARDS: OpportunityCardItem[] = [
  {
    id: 'water-trees',
    title: 'Water 5 Trees',
    subtitle: 'Green Park Plantation',
    points: '+25 EcoPoints',
    status: 'Available',
    icon: 'water',
    metaIcon: 'pin',
    positionClass: 'xl:top-[12%] xl:left-[-5%] lg:top-[9%] lg:left-[-2%]',
    animationClass: 'animate-eco-float-1',
  },
  {
    id: 'verify-plantation',
    title: 'Verify Plantation',
    subtitle: 'Review project evidence',
    points: '+40 EcoPoints',
    status: 'Pending',
    icon: 'verify',
    metaIcon: 'pin',
    positionClass: 'xl:top-[26%] xl:right-[-2%] lg:top-[23%] lg:right-[0%]',
    animationClass: 'animate-eco-float-2',
  },
  {
    id: 'join-cleanup',
    title: 'Join Lake Cleanup',
    subtitle: 'Community Initiative',
    points: '+50 EcoPoints',
    status: 'Open',
    icon: 'cleanup',
    metaIcon: 'users',
    positionClass: 'xl:bottom-[17%] xl:right-[0%] lg:bottom-[16%] lg:right-[0%]',
    animationClass: 'animate-eco-float-3',
  },
];

export const FEATURE_STRIP_ITEMS: FeatureStripItem[] = [
  {
    id: 'take-action',
    title: 'Take Action',
    description: 'Create environmental projects and initiatives.',
    icon: 'sprout',
  },
  {
    id: 'discover-tasks',
    title: 'Discover Tasks',
    description: 'Find automatically generated opportunities.',
    icon: 'layers',
  },
  {
    id: 'earn-ecopoints',
    title: 'Earn EcoPoints',
    description: 'Get rewarded for verified contributions.',
    icon: 'trophy',
  },
  {
    id: 'sustain-impact',
    title: 'Sustain Impact',
    description: 'Help maintain long-term environmental progress.',
    icon: 'infinity',
  },
];

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    id: 'discover',
    number: 1,
    title: 'Discover',
    description: 'Find environmental projects and system-generated tasks near you.',
    image: '/images/step-discover.png',
    alt: '3D laptop showing an environmental map with a location pin',
  },
  {
    id: 'take-action',
    number: 2,
    title: 'Take Action',
    description: 'Participate in tree plantation, cleanups and maintenance.',
    image: '/images/step-action.png',
    alt: '3D hand planting a young green sapling into rich soil',
  },
  {
    id: 'get-verified',
    number: 3,
    title: 'Get Verified',
    description: 'Submit evidence for community or organizer verification.',
    image: '/images/step-verify.png',
    alt: '3D green clipboard with verification checkmark and leaf',
  },
  {
    id: 'earn-grow',
    number: 4,
    title: 'Earn & Grow',
    description: 'Receive EcoPoints, climb the leaderboard and unlock rewards.',
    image: '',
    alt: '3D golden EcoPoints trophy surrounded by green laurels',
  },
];

export const EXPLORE_OPPORTUNITIES: ExploreOpportunityItem[] = [
  {
    id: 'tree-plantation',
    title: 'Tree Plantation',
    icon: 'sprout',
    image: '/images/opp-tree-plantation.jpg',
    alt: 'Hands planting a green sapling in rich soil',
  },
  {
    id: 'lake-cleanup',
    title: 'Lake Cleanup',
    icon: 'waves',
    image: '/images/opp-lake-cleanup.jpg',
    alt: 'Volunteer removing a plastic bottle from a clear lake shoreline',
  },
  {
    id: 'waste-recycling',
    title: 'Waste Recycling',
    icon: 'recycle',
    image: '/images/opp-waste-recycling.jpg',
    alt: 'Plastic bottle being dropped into a bright green recycling bin',
  },
  {
    id: 'community-garden',
    title: 'Community Garden',
    icon: 'flower',
    image: '',
    alt: 'Sunlight shining across raised beds in a lush community garden',
  },
  {
    id: 'report-issues',
    title: 'Report Issues',
    icon: 'pin',
    image: '',
    alt: 'Hand holding a smartphone displaying a green map with a red location pin',
  },
];

export const PLATFORM_HIGHLIGHTS: PlatformHighlightItem[] = [
  {
    id: 'create-manage',
    title: 'Create & Manage Projects',
    description: 'Start environmental initiatives with community support.',
    icon: 'zap',
  },
  {
    id: 'smart-opportunities',
    title: 'Smart Opportunities',
    description: 'Find personalized and automatically generated tasks nearby.',
    icon: 'layers',
  },
  {
    id: 'verified-contributions',
    title: 'Verified Contributions',
    description: 'Ensure real impact through verification.',
    icon: 'shield',
  },
  {
    id: 'ecopoints-leaderboard',
    title: 'EcoPoints & Leaderboard',
    description: 'Earn rewards and showcase impact.',
    icon: 'trophy',
  },
  {
    id: 'community-driven',
    title: 'Community Driven',
    description: 'Collaborate with people and organizations.',
    icon: 'users',
  },
  {
    id: 'long-term-impact',
    title: 'Long-Term Impact',
    description: 'Support continuous environmental maintenance.',
    icon: 'sprout',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'arjun-mehta',
    name: 'Arjun Mehta',
    location: 'Delhi',
    rating: 5,
    quote:
      'EcoQuest made it so easy to find and join local clean-up drives. Earning EcoPoints keeps me motivated!',
    avatar: '',
  },
  {
    id: 'priya-sharma',
    name: 'Priya Sharma',
    location: 'Bengaluru',
    rating: 5,
    quote:
      "I started a tree plantation project with my college group, and now we're regularly maintaining it through the app.",
    avatar: '',
  },
  {
    id: 'rohit-verma',
    name: 'Rohit Verma',
    location: 'Mumbai',
    rating: 5,
    quote:
      'The verification and leaderboard features are great. It feels good to see our collective impact grow!',
    avatar: '',
  },
  {
    id: 'ananya-nair',
    name: 'Ananya Nair',
    location: 'Kochi',
    rating: 5,
    quote:
      'Our neighborhood adopted a lakeside stretch and tracked every cleanup and sapling watering seamlessly.',
    avatar: '',
  },
  {
    id: 'kabir-desai',
    name: 'Kabir Desai',
    location: 'Pune',
    rating: 5,
    quote:
      'Turning weekend volunteering into verified impact makes bringing friends and colleagues together effortless.',
    avatar: '',
  },
];
