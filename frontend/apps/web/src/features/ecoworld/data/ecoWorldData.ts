export type WorldCategory = 'all' | 'trees' | 'water' | 'recycling' | 'awareness';

export interface InfrastructureRecord {
  id: string;
  name: string;
  type: 'Wind Energy' | 'Solar Array';
  outputLabel: string;
  description: string;
  location: string;
  worldPos: [number, number, number];
}

export type TreeGrowthStage =
  | 'pending'
  | 'seed'
  | 'sprout'
  | 'sapling'
  | 'established'
  | 'expanding'
  | 'mature';

export interface MaintenanceLogItem {
  id: string;
  date: string;
  type: 'Watering' | 'Inspection' | 'Tree Guard' | 'Mulching';
  verifiedBy: string;
  note: string;
}

export interface TreeActivityRecord {
  id: string;
  label: string;
  species: 'Neem' | 'Peepal' | 'Jamun' | 'Arjun' | 'Mango' | 'Banyan';
  scientificName: string;
  plantedDate: string; // ISO date string
  location: string;
  gpsCoords: string;
  verificationStatus: 'verified' | 'pending';
  maintenanceCount: number;
  lastVerifiedDate?: string;
  lastVerifiedAction?: string;
  nextMaintenanceDue?: string;
  healthPct: number;
  worldPos: [number, number, number];
  maintenanceHistory: MaintenanceLogItem[];
}

export interface ComputedTreeWorldState extends TreeActivityRecord {
  stage: TreeGrowthStage;
  stageLabel: string;
  daysAlive: number;
  daysToOneYear: number;
  progressToOneYear: number;
  needsMaintenanceForMilestone: boolean;
  stageReason: string;
}

export interface WaterSegmentRecord {
  id: string;
  name: string;
  location: string;
  restorationPct: number; // 0..100 verified local restoration
  wasteRemovedKg: number;
  verifiedCleanups: number;
  biodiversityUnlocked: string[];
  curveRange: [number, number]; // normalized t range along river curve
  worldCenter: [number, number, number];
  history: Array<{ date: string; wasteKg: number; participants: number; organizer: string }>;
}

export interface RecyclingHubRecord {
  id: string;
  name: string;
  tier: number;
  tierLabel: string;
  totalRecycledKg: number;
  categories: Array<{ label: string; kg: number; color: string }>;
  worldPos: [number, number, number];
  history: Array<{ date: string; item: string; kg: number }>;
}

export interface AwarenessPavilionRecord {
  id: string;
  name: string;
  tier: number;
  tierLabel: string;
  verifiedCampaigns: number;
  peopleReached: number;
  unlockedFeatures: string[];
  worldPos: [number, number, number];
  history: Array<{ date: string; campaign: string; reached: number }>;
}

export type SelectedWorldObject =
  | { kind: 'tree'; data: ComputedTreeWorldState }
  | { kind: 'water'; data: WaterSegmentRecord }
  | { kind: 'recycling'; data: RecyclingHubRecord }
  | { kind: 'awareness'; data: AwarenessPavilionRecord }
  | { kind: 'infrastructure'; data: InfrastructureRecord };

const MS_PER_DAY = 86_400_000;

function daysAgoISO(days: number): string {
  return new Date(Date.now() - days * MS_PER_DAY).toISOString().slice(0, 10);
}

/**
 * Pure data-mapping rule:
 * Computes tree growth stage from planting date AND verified maintenance/inspection records.
 * A tree NEVER advances to Established (365+ days) solely from calendar age.
 */
export function mapTreeRecordToWorld(record: TreeActivityRecord): ComputedTreeWorldState {
  const plantedMs = new Date(`${record.plantedDate}T00:00:00Z`).getTime();
  const daysAlive = Math.max(0, Math.floor((Date.now() - plantedMs) / MS_PER_DAY));
  const daysToOneYear = Math.max(0, 365 - daysAlive);
  const progressToOneYear = Math.min(100, Math.round((daysAlive / 365) * 100));

  if (record.verificationStatus === 'pending') {
    return {
      ...record,
      stage: 'pending',
      stageLabel: 'Pending Verification',
      daysAlive,
      daysToOneYear,
      progressToOneYear,
      needsMaintenanceForMilestone: false,
      stageReason:
        'Awaiting verification — displayed as a temporary preview marker and does not modify permanent world trees.',
    };
  }

  let stage: TreeGrowthStage = 'seed';
  let stageLabel = 'Tiny Seed (Bubble)';
  let needsMaintenanceForMilestone = false;
  let stageReason = 'Newly planted verified seed protected inside a growth bubble (0–30 days).';

  if (daysAlive >= 1825 && record.maintenanceCount >= 10) {
    stage = 'mature';
    stageLabel = 'Mature Tree (5+ yrs)';
    stageReason = 'Sustained for over 5 years with verified long-term maintenance records.';
  } else if (daysAlive >= 730 && record.maintenanceCount >= 6) {
    stage = 'expanding';
    stageLabel = 'Expanding Tree (2–5 yrs)';
    stageReason = 'Multi-year verified survival with expanding canopy and periodic care.';
  } else if (daysAlive >= 365 && record.maintenanceCount >= 3) {
    stage = 'established';
    stageLabel = 'Established Tree (1+ yr)';
    stageReason = 'Passed 365 days AND verified by periodic maintenance/inspection checks.';
  } else if (daysAlive >= 365 && record.maintenanceCount < 3) {
    stage = 'sapling';
    stageLabel = 'Young Sapling (Needs Verification)';
    needsMaintenanceForMilestone = true;
    stageReason =
      'Passed 365 days, but held at Young Sapling because 3+ verified maintenance/inspection checks are required to unlock Established stage.';
  } else if (daysAlive >= 180) {
    stage = 'sapling';
    stageLabel = 'Young Sapling (6–12 mo)';
    stageReason = 'Growing steadily toward the 1-year Established milestone with verified care.';
  } else if (daysAlive >= 31) {
    stage = 'sprout';
    stageLabel = 'Small Sprout (1–6 mo)';
    stageReason = 'Healthy sprout emerging from early planting phase.';
  }

  return {
    ...record,
    stage,
    stageLabel,
    daysAlive,
    daysToOneYear,
    progressToOneYear,
    needsMaintenanceForMilestone,
    stageReason,
  };
}

/** Smooth 2D value noise & multi-octave fBm for erosion-inspired natural valley terrain. */
function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x: number, z: number, octaves = 4): number {
  let val = 0;
  let amp = 0.55;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += (valueNoise2D(x * freq, z * freq) - 0.5) * 2 * amp;
    freq *= 2.04;
    amp *= 0.48;
  }
  return val;
}

/** Deterministic terrain height helper shared between terrain mesh and all placed 3D entities. */
export function getWorldHeight(x: number, z: number): number {
  const rcx = getRiverCenterX(z);
  const distToRiver = Math.abs(x - rcx);

  // Multi-octave organic hills + gentle ridged contours
  let h = fbm2D(x * 0.085, z * 0.085, 4) * 1.15 + fbm2D(x * 0.032 + 12.4, z * 0.032, 2) * 0.72;

  // Flatten gently around central Eco Home plateau (0, -2.2)
  const homeDist = Math.hypot(x - 0, z + 2.2);
  const homeFlatten = Math.max(0, Math.min(1, (homeDist - 3.6) / 3.4));
  h = h * homeFlatten + 0.52 * (1 - homeFlatten);

  // Smooth elevated valley amphitheater hills along the back/outer perimeter
  const rim = Math.max(0, (Math.hypot(x * 0.86, z + 0.6) - 10.6) / 6.2);
  h += rim * rim * 1.85;

  // Slight organic slope downward toward the front-right edge
  h += Math.max(0, -z - 8) * 0.14;

  // Carve smooth meandering river channel with gently sloping banks
  if (distToRiver < 3.8) {
    const t = distToRiver / 3.8;
    const bank = Math.cos(t * Math.PI * 0.5);
    h -= bank * bank * 1.58;
  }

  // Slight falloff near outer circular island skirt for natural silhouette
  const radial = Math.hypot(x * 0.9, z);
  if (radial > 16.2) {
    const drop = (radial - 16.2) / 3.8;
    h -= drop * drop * 2.1;
  }

  return h;
}

export function getRiverCenterX(z: number): number {
  return Math.sin(z * 0.22 + 0.4) * 3.1 + 3.4;
}

/** Illustrative Demo Activity Records (ready to be replaced by Supabase queries). */
export const MOCK_TREE_RECORDS: TreeActivityRecord[] = [
  {
    id: 'EQ-TREE-001',
    label: 'Green Park Sapling #12',
    species: 'Neem',
    scientificName: 'Azadirachta indica',
    plantedDate: daysAgoISO(12),
    location: 'Green Park Community, Delhi',
    gpsCoords: '28.5597° N, 77.2069° E',
    verificationStatus: 'verified',
    maintenanceCount: 1,
    lastVerifiedDate: daysAgoISO(2),
    lastVerifiedAction: 'Post-planting inspection',
    nextMaintenanceDue: 'In 5 days (Watering check)',
    healthPct: 92,
    worldPos: [-3.8, 0, 1.4],
    maintenanceHistory: [
      {
        id: 'm1',
        date: daysAgoISO(12),
        type: 'Inspection',
        verifiedBy: '@PriyaMehta',
        note: 'Initial geo-tagged planting verified.',
      },
    ],
  },
  {
    id: 'EQ-TREE-002',
    label: 'Punjabi Bagh Cluster #4',
    species: 'Peepal',
    scientificName: 'Ficus religiosa',
    plantedDate: daysAgoISO(78),
    location: 'Punjabi Bagh, Delhi',
    gpsCoords: '28.6692° N, 77.1317° E',
    verificationStatus: 'verified',
    maintenanceCount: 2,
    lastVerifiedDate: daysAgoISO(6),
    lastVerifiedAction: 'Watering & moisture log',
    nextMaintenanceDue: 'In 8 days (Quarterly audit)',
    healthPct: 86,
    worldPos: [-5.6, 0, -0.8],
    maintenanceHistory: [
      {
        id: 'm2',
        date: daysAgoISO(6),
        type: 'Watering',
        verifiedBy: '@AditiSharma',
        note: 'Soil moist, fresh leaf buds confirmed.',
      },
      {
        id: 'm3',
        date: daysAgoISO(45),
        type: 'Tree Guard',
        verifiedBy: '@RohanVerma',
        note: 'Bamboo guard installed securely.',
      },
    ],
  },
  {
    id: 'EQ-TREE-003',
    label: 'Lodhi Belt Jamun #7',
    species: 'Jamun',
    scientificName: 'Syzygium cumini',
    plantedDate: daysAgoISO(295),
    location: 'Lodhi Colony, Delhi',
    gpsCoords: '28.5872° N, 77.2249° E',
    verificationStatus: 'verified',
    maintenanceCount: 4,
    lastVerifiedDate: daysAgoISO(11),
    lastVerifiedAction: 'Growth & mulching inspection',
    nextMaintenanceDue: 'In 19 days (Pre-milestone check)',
    healthPct: 94,
    worldPos: [-2.4, 0, 4.1],
    maintenanceHistory: [
      {
        id: 'm4',
        date: daysAgoISO(11),
        type: 'Inspection',
        verifiedBy: '@PriyaMehta',
        note: 'Strong stem growth; 70 days to 1-year milestone.',
      },
      {
        id: 'm5',
        date: daysAgoISO(90),
        type: 'Mulching',
        verifiedBy: '@KunalYadav',
        note: 'Organic mulch ring applied.',
      },
    ],
  },
  {
    id: 'EQ-TREE-004',
    label: 'Rohini Sector 7 Arjun #2',
    species: 'Arjun',
    scientificName: 'Terminalia arjuna',
    plantedDate: daysAgoISO(402),
    location: 'Rohini Sector 7, Delhi',
    gpsCoords: '28.7076° N, 77.1183° E',
    verificationStatus: 'verified',
    maintenanceCount: 1, // < 3 -> intentionally held at Young Sapling!
    lastVerifiedDate: daysAgoISO(190),
    lastVerifiedAction: 'Watering check',
    nextMaintenanceDue: 'Overdue (Needs 2 inspections)',
    healthPct: 68,
    worldPos: [-6.9, 0, 3.3],
    maintenanceHistory: [
      {
        id: 'm6',
        date: daysAgoISO(190),
        type: 'Watering',
        verifiedBy: '@SimranKaur',
        note: 'Needs 2 more verified inspections to unlock Established stage.',
      },
    ],
  },
  {
    id: 'EQ-TREE-005',
    label: 'Central Ridge Neem #1',
    species: 'Neem',
    scientificName: 'Azadirachta indica',
    plantedDate: daysAgoISO(510),
    location: 'Central Ridge, Delhi',
    gpsCoords: '28.6139° N, 77.1770° E',
    verificationStatus: 'verified',
    maintenanceCount: 6,
    lastVerifiedDate: daysAgoISO(14),
    lastVerifiedAction: 'Annual survival inspection',
    nextMaintenanceDue: 'In 42 days (Routine check)',
    healthPct: 95,
    worldPos: [-4.5, 0, -4.4],
    maintenanceHistory: [
      {
        id: 'm7',
        date: daysAgoISO(14),
        type: 'Inspection',
        verifiedBy: '@AditiSharma',
        note: '1-year milestone sustained with thriving canopy.',
      },
    ],
  },
  {
    id: 'EQ-TREE-006',
    label: 'Hauz Khas Mango Grove',
    species: 'Mango',
    scientificName: 'Mangifera indica',
    plantedDate: daysAgoISO(1180),
    location: 'Hauz Khas, Delhi',
    gpsCoords: '28.5535° N, 77.1945° E',
    verificationStatus: 'verified',
    maintenanceCount: 11,
    lastVerifiedDate: daysAgoISO(9),
    lastVerifiedAction: 'Canopy & soil audit',
    nextMaintenanceDue: 'In 55 days (Seasonal audit)',
    healthPct: 97,
    worldPos: [-8.1, 0, -3.5],
    maintenanceHistory: [
      {
        id: 'm8',
        date: daysAgoISO(9),
        type: 'Inspection',
        verifiedBy: '@RohanVerma',
        note: 'Broad multi-branch crown verified in annual audit.',
      },
    ],
  },
  {
    id: 'EQ-TREE-007',
    label: 'Sanjay Van Legacy Banyan',
    species: 'Banyan',
    scientificName: 'Ficus benghalensis',
    plantedDate: daysAgoISO(2140),
    location: 'Sanjay Van, Delhi',
    gpsCoords: '28.5318° N, 77.1793° E',
    verificationStatus: 'verified',
    maintenanceCount: 18,
    lastVerifiedDate: daysAgoISO(5),
    lastVerifiedAction: 'Heritage tree verification',
    nextMaintenanceDue: 'In 90 days (Annual stewardship)',
    healthPct: 99,
    worldPos: [-1.4, 0, -6.9],
    maintenanceHistory: [
      {
        id: 'm9',
        date: daysAgoISO(5),
        type: 'Inspection',
        verifiedBy: '@EcoQuestBoard',
        note: '5+ year legacy tree hosting local bird nests.',
      },
    ],
  },
  {
    id: 'EQ-TREE-PENDING-1',
    label: 'Pending Sapling Preview',
    species: 'Neem',
    scientificName: 'Azadirachta indica',
    plantedDate: daysAgoISO(3),
    location: 'Punjabi Bagh, Delhi',
    gpsCoords: '28.6685° N, 77.1304° E',
    verificationStatus: 'pending',
    maintenanceCount: 0,
    nextMaintenanceDue: 'Pending organizer verification',
    healthPct: 80,
    worldPos: [-0.9, 0, 2.2],
    maintenanceHistory: [],
  },
];

export const MOCK_INFRASTRUCTURE: InfrastructureRecord[] = [
  {
    id: 'infra-wind-ridge',
    name: 'Ridge Micro-Wind Cluster',
    type: 'Wind Energy',
    outputLabel: '3 turbines • ~12 kWh/day (illustrative)',
    description:
      'Small-scale wind turbines powering EcoWorld community irrigation pumps and night pathway lights.',
    location: 'Northern Ridge Boundary',
    worldPos: [-11.2, 0, -9.8],
  },
  {
    id: 'infra-solar-array',
    name: 'Community Solar Ground Array',
    type: 'Solar Array',
    outputLabel: '6 panels • ~9.4 kWh/day (illustrative)',
    description:
      'Clean photovoltaic panels supporting the Recycling Hub and Knowledge Pavilion displays.',
    location: 'Eco Home East Lawn',
    worldPos: [-3.2, 0, -8.2],
  },
];

export const MOCK_WATER_SEGMENTS: WaterSegmentRecord[] = [
  {
    id: 'wazirabad-north',
    name: 'Wazirabad Shoreline',
    location: 'Wazirabad, Delhi (North Segment)',
    restorationPct: 78,
    wasteRemovedKg: 64,
    verifiedCleanups: 4,
    biodiversityUnlocked: ['Clear Water Flow', 'Reeds & Lily Pads', 'Swimming Fish', 'Water Birds'],
    curveRange: [0.0, 0.34],
    worldCenter: [getRiverCenterX(-8.5), -0.35, -8.5],
    history: [
      { date: '28 Dec', wasteKg: 24, participants: 18, organizer: '@RohanVerma' },
      { date: '14 Dec', wasteKg: 19, participants: 14, organizer: '@AditiSharma' },
      { date: '01 Dec', wasteKg: 21, participants: 16, organizer: '@RohanVerma' },
    ],
  },
  {
    id: 'okhla-bend',
    name: 'Central River Bend',
    location: 'Central Bridge Section',
    restorationPct: 48,
    wasteRemovedKg: 32,
    verifiedCleanups: 2,
    biodiversityUnlocked: ['Partial Aquatic Plants', 'Improving Clarity'],
    curveRange: [0.34, 0.67],
    worldCenter: [getRiverCenterX(0), -0.35, 0],
    history: [
      { date: '21 Dec', wasteKg: 18, participants: 12, organizer: '@PriyaMehta' },
      { date: '05 Dec', wasteKg: 14, participants: 10, organizer: '@KunalYadav' },
    ],
  },
  {
    id: 'kalindi-downstream',
    name: 'Downstream Wetland',
    location: 'South Bank (Needs More Cleanups)',
    restorationPct: 22,
    wasteRemovedKg: 8,
    verifiedCleanups: 1,
    biodiversityUnlocked: ['Initial Cleanup Logged — Rest of segment still polluted'],
    curveRange: [0.67, 1.0],
    worldCenter: [getRiverCenterX(8.5), -0.35, 8.5],
    history: [{ date: '11 Dec', wasteKg: 8, participants: 6, organizer: '@SimranKaur' }],
  },
];

export const MOCK_RECYCLING_HUB: RecyclingHubRecord = {
  id: 'recycling-hub-main',
  name: 'Circular Economy Recycling Hub',
  tier: 2,
  tierLabel: 'Tier 2 — Active Sorting & Compost Station',
  totalRecycledKg: 146,
  categories: [
    { label: 'Plastic', kg: 72, color: '#2563eb' },
    { label: 'Paper & Cardboard', kg: 41, color: '#eab308' },
    { label: 'Metal & Cans', kg: 18, color: '#64748b' },
    { label: 'Organic Compost', kg: 15, color: '#16a34a' },
  ],
  worldPos: [8.8, 0, -2.5],
  history: [
    { date: '26 Dec', item: 'Dwarka Recycling Camp', kg: 52 },
    { date: '15 Dec', item: 'Lake Plastic Segregation', kg: 48 },
    { date: '02 Dec', item: 'Campus E-Waste & Paper Drive', kg: 46 },
  ],
};

export const MOCK_AWARENESS_PAVILION: AwarenessPavilionRecord = {
  id: 'awareness-pavilion-main',
  name: 'Environmental Knowledge Pavilion',
  tier: 3,
  tierLabel: 'Tier 3 — Community Gathering Pavilion',
  verifiedCampaigns: 4,
  peopleReached: 420,
  unlockedFeatures: [
    'Interactive Knowledge Boards',
    'Community Amphitheater Benches',
    'Covered Education Pavilion',
    'Workshop Display Banners',
  ],
  worldPos: [7.6, 0, 5.4],
  history: [
    { date: '22 Dec', campaign: 'Waste Segregation Workshop', reached: 140 },
    { date: '12 Dec', campaign: 'Plastic-Free Campus Rally', reached: 120 },
    { date: '29 Nov', campaign: 'Urban Canopy Awareness Talk', reached: 95 },
    { date: '15 Nov', campaign: 'School Eco-Club Session', reached: 65 },
  ],
};

export const MAPPED_TREES = MOCK_TREE_RECORDS.map(mapTreeRecordToWorld);

export const WORLD_SUMMARY = {
  verifiedTrees: MAPPED_TREES.filter((t) => t.verificationStatus === 'verified').length,
  sustainedTrees: MAPPED_TREES.filter((t) =>
    ['established', 'expanding', 'mature'].includes(t.stage)
  ).length,
  restoredWaterSegments: MOCK_WATER_SEGMENTS.filter((w) => w.restorationPct >= 45).length,
  totalWaterSegments: MOCK_WATER_SEGMENTS.length,
  wasteRecycledKg: MOCK_RECYCLING_HUB.totalRecycledKg,
  peopleReached: MOCK_AWARENESS_PAVILION.peopleReached,
  level: 4,
  levelTitle: 'EcoExplorer',
  ecoPoints: 2150,
};
