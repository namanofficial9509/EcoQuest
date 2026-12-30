export type WastePriority = 'High Priority' | 'High Waste' | 'Medium' | 'Low';

export interface CleanupZone {
  id: 'east-shore' | 'north-shore' | 'west-bank' | 'south-bank';
  name: string;
  shortLabel: string;
  priority: WastePriority;
  wasteRangeLabel: string;
  estWasteKg: number;
  areaCoverage: string;
  wasteType: string;
  impactLabel: string;
  volunteersRange: string;
  bagsCount: number;
  glovesPairs: number;
  tools: string;
  costMin: number;
  costMax: number;
  recyclablePct: number;
  organicPct: number;
  nonRecyclablePct: number;
  image: string;
  mapPos: { x: number; y: number };
  pinColor: 'red' | 'amber' | 'green';
  heatPos: { cx: number; cy: number; rx: number; ry: number; color: string };
}

export interface CleanupPartner {
  id: string;
  name: string;
  role: string;
  badgeText: string;
  accentBg: string;
  accentColor: string;
  initials: string;
}

export interface CleanupTaskItem {
  id: string;
  label: string;
  badge: string;
}

export const CLEANUP_ZONES: CleanupZone[] = [
  {
    id: 'east-shore',
    name: 'Yamuna Lake – East Shore',
    shortLabel: 'East Shore',
    priority: 'High Priority',
    wasteRangeLabel: '~ 180 – 220 kg',
    estWasteKg: 200,
    areaCoverage: '~ 1.2 km',
    wasteType: 'Plastic, Paper, Mixed',
    impactLabel: 'High (Water & Biodiversity)',
    volunteersRange: '20 – 40',
    bagsCount: 100,
    glovesPairs: 40,
    tools: 'Grabber, Rake, Dustpan',
    costMin: 4000,
    costMax: 7000,
    recyclablePct: 60,
    organicPct: 20,
    nonRecyclablePct: 20,
    image: '/images/opp-lake-cleanup.jpg',
    mapPos: { x: 80, y: 27 },
    pinColor: 'red',
    heatPos: { cx: 300, cy: 96, rx: 38, ry: 28, color: 'rgba(239, 68, 68, 0.34)' },
  },
  {
    id: 'north-shore',
    name: 'Yamuna Lake – North Shore',
    shortLabel: 'North Shore',
    priority: 'High Waste',
    wasteRangeLabel: '~ 200 – 240 kg',
    estWasteKg: 220,
    areaCoverage: '~ 1.4 km',
    wasteType: 'Single-use Plastic, Bottles',
    impactLabel: 'Very High (Inflow Channel)',
    volunteersRange: '25 – 45',
    bagsCount: 115,
    glovesPairs: 45,
    tools: 'Grabber, Net, Rake',
    costMin: 4500,
    costMax: 7800,
    recyclablePct: 65,
    organicPct: 15,
    nonRecyclablePct: 20,
    image: '/images/opp-lake-cleanup.jpg',
    mapPos: { x: 24, y: 22 },
    pinColor: 'red',
    heatPos: { cx: 154, cy: 62, rx: 40, ry: 24, color: 'rgba(239, 68, 68, 0.38)' },
  },
  {
    id: 'west-bank',
    name: 'Yamuna Lake – West Bank',
    shortLabel: 'West Bank',
    priority: 'Medium',
    wasteRangeLabel: '~ 100 – 140 kg',
    estWasteKg: 120,
    areaCoverage: '~ 0.9 km',
    wasteType: 'Packaging, Leaves, Litter',
    impactLabel: 'Moderate (Shoreline Park)',
    volunteersRange: '12 – 24',
    bagsCount: 65,
    glovesPairs: 25,
    tools: 'Grabber, Dustpan, Broom',
    costMin: 2500,
    costMax: 4500,
    recyclablePct: 55,
    organicPct: 25,
    nonRecyclablePct: 20,
    image: '/images/opp-waste-recycling.jpg',
    mapPos: { x: 18, y: 74 },
    pinColor: 'amber',
    heatPos: { cx: 118, cy: 156, rx: 32, ry: 24, color: 'rgba(245, 158, 11, 0.34)' },
  },
  {
    id: 'south-bank',
    name: 'Yamuna Lake – South Bank',
    shortLabel: 'South Bank',
    priority: 'Low',
    wasteRangeLabel: '~ 65 – 95 kg',
    estWasteKg: 80,
    areaCoverage: '~ 0.7 km',
    wasteType: 'Organic Debris, Minor Litter',
    impactLabel: 'Low–Moderate (Preventive)',
    volunteersRange: '10 – 18',
    bagsCount: 45,
    glovesPairs: 20,
    tools: 'Grabber, Rake, Compost Bags',
    costMin: 1800,
    costMax: 3200,
    recyclablePct: 45,
    organicPct: 35,
    nonRecyclablePct: 20,
    image: '/images/green-movement-bg.jpg',
    mapPos: { x: 80, y: 76 },
    pinColor: 'green',
    heatPos: { cx: 298, cy: 170, rx: 28, ry: 20, color: 'rgba(34, 197, 94, 0.30)' },
  },
];

export const CLEANUP_PARTNERS: CleanupPartner[] = [
  {
    id: 'dmc',
    name: 'Delhi Municipal Corporation',
    role: 'Waste collection & disposal support',
    badgeText: 'Civic Partner (Sample)',
    accentBg: '#fff7ed',
    accentColor: '#c2410c',
    initials: 'DM',
  },
  {
    id: 'sntp',
    name: 'Say No To Plastic Foundation',
    role: 'Volunteer & awareness support',
    badgeText: 'NGO Partner (Sample)',
    accentBg: '#fef2f2',
    accentColor: '#b91c1c',
    initials: 'SN',
  },
];

export const CLEANUP_VOLUNTEER_TASKS: CleanupTaskItem[] = [
  { id: 'participate', label: 'Participate in Cleanup Drive', badge: 'Event' },
  { id: 'segregate', label: 'Segregate Collected Waste', badge: 'On-site' },
  { id: 'transport', label: 'Transport Waste to Collection Point', badge: 'Logistics' },
  { id: 'inspect', label: 'On-Site Cleanup Inspection', badge: 'Inspection' },
  { id: 'awareness', label: 'Spread Awareness', badge: 'Post-Event' },
];

export const CLEANUP_DURATION_OPTIONS = [
  '10 Jan 2027 • 7:30 AM – 11:30 AM',
  '17 Jan 2027 • 7:00 AM – 11:00 AM',
  '24 Jan 2027 • 8:00 AM – 12:00 PM',
  '07 Feb 2027 • 7:30 AM – 11:30 AM',
];
