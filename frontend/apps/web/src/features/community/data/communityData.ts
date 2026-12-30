export type CommunityTab =
  | 'all'
  | 'following'
  | 'organizations'
  | 'eco-innovations'
  | 'projects'
  | 'qa'
  | 'events';

export type InnovationCategory =
  | 'All Innovations'
  | 'Sustainable Products'
  | 'Eco-Packaging'
  | 'Plastic Alternatives'
  | 'Upcycled Products'
  | 'Natural Household Products'
  | 'Sustainable Fashion'
  | 'Reusable Products'
  | 'DIY Eco-Innovations';

export type CommunitySort = 'Latest' | 'Trending' | 'Most Liked';

export interface CommentReply {
  id: string;
  author: string;
  avatarId: string;
  text: string;
  timeAgo: string;
}

export interface PostComment {
  id: string;
  author: string;
  avatarId: string;
  text: string;
  timeAgo: string;
  replies: CommentReply[];
}

export interface BaseFeedRecord {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarId: string;
  authorType: 'individual' | 'organization';
  authorBadge: string;
  verifiedDemo?: boolean; // Clearly demo verification flag
  pinned?: boolean;
  timeAgo: string;
  timestamp: number;
  category: Exclude<CommunityTab, 'all' | 'following' | 'organizations'>;
  title: string;
  body: string;
  hashtags: string[];
  images: string[];
  videoUrl?: string;
  linkUrl?: string;
  likes: number;
  shares: number;
  comments: PostComment[];
  isFollowingAuthor: boolean;
}

export interface RegularCommunityPost extends BaseFeedRecord {
  kind: 'community';
}

export interface EcoInnovationProductPost extends BaseFeedRecord {
  kind: 'eco-innovation';
  category: 'eco-innovations';
  productName: string;
  productCategory: Exclude<InnovationCategory, 'All Innovations'>;
  materialsUsed: string[];
  environmentalBenefits: string[];
  priceLabel?: string; // Illustrative demo price
  purchaseUrl: string | null; // Strictly null for demo items (no invented URLs!)
  creatorName: string;
}

export type AnyCommunityPost = RegularCommunityPost | EcoInnovationProductPost;

export const INNOVATION_CATEGORIES: Exclude<InnovationCategory, 'All Innovations'>[] = [
  'Sustainable Products',
  'Eco-Packaging',
  'Plastic Alternatives',
  'Upcycled Products',
  'Natural Household Products',
  'Sustainable Fashion',
  'Reusable Products',
  'DIY Eco-Innovations',
];

export const TRENDING_TAGS = [
  '#EcoProduct',
  '#PlasticFree',
  '#Upcycling',
  '#SustainableLiving',
  '#GreenInnovation',
  '#DIY',
];

export const INNOVATION_ZONE_TILES: Array<{
  category: Exclude<InnovationCategory, 'All Innovations'>;
  image: string;
  tint: string;
}> = [
  {
    category: 'Sustainable Products',
    image: '/images/reward-nursery.jpg',
    tint: 'bg-[#eefaf1]',
  },
  {
    category: 'Eco-Packaging',
    image: '/images/opp-waste-recycling.jpg',
    tint: 'bg-[#fef9eb]',
  },
  {
    category: 'Plastic Alternatives',
    image: '/images/opp-lake-cleanup.jpg',
    tint: 'bg-[#eef6fd]',
  },
  {
    category: 'Upcycled Products',
    image: '/images/reward-tshirt.jpg',
    tint: 'bg-[#f4f1fd]',
  },
];

export const TOP_COMMUNITY_CONTRIBUTORS = [
  {
    id: 'aditi',
    name: 'Aditi Sharma',
    posts: 32,
    innovations: 4,
    points: 2840,
    rank: 1,
  },
  {
    id: 'rohan',
    name: 'Rohan Verma',
    posts: 28,
    innovations: 3,
    points: 2560,
    rank: 2,
  },
  {
    id: 'priya',
    name: 'Priya Mehta',
    posts: 20,
    innovations: 2,
    points: 2310,
    rank: 3,
  },
];

export const INITIAL_ECO_INNOVATIONS: EcoInnovationProductPost[] = [
  {
    kind: 'eco-innovation',
    id: 'inn-bamboo-bottle',
    authorId: 'org-greenloop',
    authorName: 'GreenLoop Innovations',
    authorAvatarId: 'org-greenloop',
    authorType: 'organization',
    authorBadge: 'Organization • Demo Listing',
    verifiedDemo: true,
    pinned: true,
    timeAgo: '2 days ago',
    timestamp: Date.now() - 2 * 86400000,
    category: 'eco-innovations',
    title: 'Introducing: Bamboo Water Bottle',
    body: 'A sustainable, durable and plastic-free water bottle crafted from naturally treated bamboo with a food-grade interior liner. Lightweight, leak-proof and designed for everyday reuse.',
    hashtags: ['#EcoProduct', '#PlasticFree', '#SustainableLiving', '#GreenInnovation'],
    images: ['/images/reward-nursery.jpg'],
    likes: 342,
    shares: 27,
    isFollowingAuthor: true,
    productName: 'Bamboo Water Bottle',
    productCategory: 'Reusable Products',
    materialsUsed: ['Treated Bamboo', 'Food-Grade Steel Liner', 'Silicone Seal'],
    environmentalBenefits: [
      '100% Biodegradable Exterior',
      'BPA Free',
      'Reusable & Durable',
      'Lightweight & Leak-proof',
    ],
    priceLabel: '₹799',
    purchaseUrl: null,
    creatorName: 'GreenLoop Innovations',
    comments: [
      {
        id: 'c1',
        author: 'Aditi Sharma',
        avatarId: 'aditi',
        text: 'Love the finish on this! Does it keep water cool during afternoon drives?',
        timeAgo: '1 day ago',
        replies: [
          {
            id: 'r1',
            author: 'GreenLoop Innovations',
            avatarId: 'org-greenloop',
            text: 'Yes! The double-wall liner keeps water cool for up to 10 hours (illustrative spec).',
            timeAgo: '18h ago',
          },
        ],
      },
    ],
  },
  {
    kind: 'eco-innovation',
    id: 'inn-areca-containers',
    authorId: 'org-ecocraft',
    authorName: 'EcoCraft Labs',
    authorAvatarId: 'org-ecocraft',
    authorType: 'organization',
    authorBadge: 'Organization • Demo Listing',
    verifiedDemo: true,
    timeAgo: '1 day ago',
    timestamp: Date.now() - 1 * 86400000,
    category: 'eco-innovations',
    title: 'Areca Leaf Meal Containers — Plastic-Free Dining',
    body: 'Biodegradable, sturdy meal containers heat-pressed from naturally fallen areca palm leaves. A practical zero-plastic replacement for disposable foam and takeaway boxes.',
    hashtags: ['#PlasticFree', '#EcoPackaging', '#EcoProduct'],
    images: ['/images/green-movement-bg.jpg'],
    likes: 256,
    shares: 18,
    isFollowingAuthor: false,
    productName: 'Areca Leaf Food Container',
    productCategory: 'Eco-Packaging',
    materialsUsed: ['Fallen Areca Palm Leaves'],
    environmentalBenefits: ['Zero Chemical Coatings', 'Home Compostable', 'Microwave Friendly'],
    priceLabel: '₹499',
    purchaseUrl: null,
    creatorName: 'EcoCraft Labs',
    comments: [],
  },
  {
    kind: 'eco-innovation',
    id: 'inn-bamboo-toothbrush',
    authorId: 'org-earthbasics',
    authorName: 'EarthBasics',
    authorAvatarId: 'org-earthbasics',
    authorType: 'organization',
    authorBadge: 'Organization • Demo Listing',
    verifiedDemo: true,
    timeAgo: '3 days ago',
    timestamp: Date.now() - 3 * 86400000,
    category: 'eco-innovations',
    title: 'Bamboo Toothbrush (Pack of 2)',
    body: 'Replace single-use plastic toothbrushes with ergonomically shaped Moso bamboo handles and soft plant-derived bristles.',
    hashtags: ['#EcoProduct', '#PlasticFree', '#SustainableLiving'],
    images: ['/images/opp-tree-plantation.jpg'],
    likes: 189,
    shares: 14,
    isFollowingAuthor: true,
    productName: 'Bamboo Toothbrush (Pack of 2)',
    productCategory: 'Plastic Alternatives',
    materialsUsed: ['Moso Bamboo Handle', 'Castor-Bean Bristles'],
    environmentalBenefits: ['Compostable Handle', 'Plastic-Free Paper Box'],
    priceLabel: '₹149',
    purchaseUrl: null,
    creatorName: 'EarthBasics',
    comments: [],
  },
  {
    kind: 'eco-innovation',
    id: 'inn-cloth-bags',
    authorId: 'priya',
    authorName: 'Priya Mehta',
    authorAvatarId: 'priya',
    authorType: 'individual',
    authorBadge: 'Green Leader • Level 5',
    timeAgo: '4 days ago',
    timestamp: Date.now() - 4 * 86400000,
    category: 'eco-innovations',
    title: 'Upcycled Cotton Produce Tote Bags',
    body: 'Sewn locally from surplus cotton fabric scraps. Fold flat into any pocket and replace dozens of single-use polythene grocery bags every month.',
    hashtags: ['#Upcycling', '#PlasticFree', '#DIY'],
    images: ['/images/reward-tshirt.jpg'],
    likes: 148,
    shares: 21,
    isFollowingAuthor: true,
    productName: 'Reusable Cloth Tote Set',
    productCategory: 'Sustainable Fashion',
    materialsUsed: ['Upcycled Surplus Cotton', 'Jute Drawstring'],
    environmentalBenefits: ['Washable & Long-Lasting', 'Diverts Textile Waste'],
    priceLabel: '₹249',
    purchaseUrl: null,
    creatorName: 'Priya Mehta',
    comments: [],
  },
  {
    kind: 'eco-innovation',
    id: 'inn-recycled-mailers',
    authorId: 'org-greenloop',
    authorName: 'GreenLoop Innovations',
    authorAvatarId: 'org-greenloop',
    authorType: 'organization',
    authorBadge: 'Organization • Demo Listing',
    verifiedDemo: true,
    timeAgo: '5 days ago',
    timestamp: Date.now() - 5 * 86400000,
    category: 'eco-innovations',
    title: 'Recycled-Paper Shipping Mailers',
    body: 'Padded shipping envelopes manufactured from 100% post-consumer recycled kraft paper with honeycomb cushioning replacing bubble wrap.',
    hashtags: ['#EcoPackaging', '#GreenInnovation', '#Upcycling'],
    images: ['/images/opp-waste-recycling.jpg'],
    likes: 132,
    shares: 19,
    isFollowingAuthor: true,
    productName: 'Recycled-Paper Packaging Kit',
    productCategory: 'Eco-Packaging',
    materialsUsed: ['Post-Consumer Kraft Paper', 'Water-Activated Starch Tape'],
    environmentalBenefits: ['Zero Bubble Wrap', '100% Curbside Recyclable'],
    priceLabel: '₹349',
    purchaseUrl: null,
    creatorName: 'GreenLoop Innovations',
    comments: [],
  },
  {
    kind: 'eco-innovation',
    id: 'inn-natural-cleaner',
    authorId: 'kunal',
    authorName: 'Kunal Yadav',
    authorAvatarId: 'kunal',
    authorType: 'individual',
    authorBadge: 'EcoExplorer • Level 4',
    timeAgo: '6 days ago',
    timestamp: Date.now() - 6 * 86400000,
    category: 'eco-innovations',
    title: 'DIY Citrus Bio-Enzyme Floor Cleaner',
    body: 'Fermented orange & lemon peel cleaner with zero harsh phosphates. Cleans floors safely while repurposing daily kitchen fruit scraps.',
    hashtags: ['#DIY', '#SustainableLiving', '#GreenInnovation'],
    images: ['/images/collective-impact-bg.jpg'],
    likes: 114,
    shares: 16,
    isFollowingAuthor: false,
    productName: 'Citrus Bio-Enzyme Cleaner',
    productCategory: 'Natural Household Products',
    materialsUsed: ['Citrus Peels', 'Jaggery', 'Filtered Water'],
    environmentalBenefits: ['Greywater Safe', 'Zero Synthetic Fragrance'],
    priceLabel: '₹199',
    purchaseUrl: null,
    creatorName: 'Kunal Yadav',
    comments: [],
  },
];

export const INITIAL_COMMUNITY_POSTS: RegularCommunityPost[] = [
  {
    kind: 'community',
    id: 'post-diy-compost',
    authorId: 'aditi',
    authorName: 'Aditi Sharma',
    authorAvatarId: 'aditi',
    authorType: 'individual',
    authorBadge: 'EcoExplorer • Level 5',
    timeAgo: '6 hours ago',
    timestamp: Date.now() - 6 * 3600000,
    category: 'projects',
    title: 'My DIY Compost Bin at Home',
    body: 'Turned my kitchen waste into rich garden compost using a simple, low-cost two-tier bin setup! Alternating wet fruit scraps with dry leaves eliminates odor and cuts household landfill waste almost in half.',
    hashtags: ['#DIY', '#Upcycling', '#SustainableLiving'],
    images: ['/images/opp-waste-recycling.jpg', '/images/opp-tree-plantation.jpg'],
    likes: 118,
    shares: 9,
    isFollowingAuthor: true,
    comments: [
      {
        id: 'c2',
        author: 'Rohan Verma',
        avatarId: 'rohan',
        text: 'How often do you aerate the lower layer? Planning to start one on our balcony!',
        timeAgo: '3h ago',
        replies: [
          {
            id: 'r2',
            author: 'Aditi Sharma',
            avatarId: 'aditi',
            text: 'Once every 4–5 days with a small trowel keeps it light and earthy.',
            timeAgo: '2h ago',
          },
        ],
      },
    ],
  },
  {
    kind: 'community',
    id: 'post-qa-mulching',
    authorId: 'rohan',
    authorName: 'Rohan Verma',
    authorAvatarId: 'rohan',
    authorType: 'individual',
    authorBadge: 'Green Leader • Level 5',
    timeAgo: '1 day ago',
    timestamp: Date.now() - 28 * 3600000,
    category: 'qa',
    title: 'Best natural mulch for young Neem saplings in dry Delhi winters?',
    body: 'We are maintaining 15 saplings near Punjabi Bagh. Should we use shredded dry leaves or coco-peat rings to retain morning dew better? Would love community tips!',
    hashtags: ['#SustainableLiving', '#GreenInnovation'],
    images: [],
    likes: 64,
    shares: 5,
    isFollowingAuthor: true,
    comments: [],
  },
  {
    kind: 'community',
    id: 'post-event-yamuna',
    authorId: 'org-ecocraft',
    authorName: 'EcoCraft Labs',
    authorAvatarId: 'org-ecocraft',
    authorType: 'organization',
    authorBadge: 'Organization • Demo Event',
    verifiedDemo: true,
    timeAgo: '2 days ago',
    timestamp: Date.now() - 50 * 3600000,
    category: 'events',
    title: 'Sunday Riverbank Cleanup & Zero-Waste Picnic Meetup',
    body: 'Join volunteers at Wazirabad Ghat Gate 2 this Sunday at 7:30 AM. Reusable steel cups and gloves will be provided — bring a friend and help us segregate shoreline plastics!',
    hashtags: ['#PlasticFree', '#SustainableLiving'],
    images: ['/images/opp-lake-cleanup.jpg'],
    likes: 94,
    shares: 22,
    isFollowingAuthor: false,
    comments: [],
  },
];

export const FEATURED_PRODUCT_IDS = [
  'inn-bamboo-bottle',
  'inn-areca-containers',
  'inn-bamboo-toothbrush',
];
