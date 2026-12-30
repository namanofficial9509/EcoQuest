export interface PlantationSite {
  id: string;
  name: string;
  areaLabel: string;
  distanceKm: number;
  baseAreaSqM: number;
  sunlight: 'High' | 'Moderate–High' | 'Full Sun';
  waterAccess: string;
  suitability: number;
  tag: string;
  image: string;
  mapPos: { x: number; y: number };
}

export interface TreeSpeciesOption {
  id: 'neem' | 'peepal' | 'jamun' | 'arjun';
  commonName: string;
  scientificName: string;
  badge: string;
  reason: string;
  costMinPerUnit: number;
  costMaxPerUnit: number;
  spacing: string;
}

export interface SaplingSupplier {
  id: string;
  name: string;
  distanceKm: number;
  area: string;
  samplePrice: number;
  speciesNote: string;
  image: string;
}

export const PLANTATION_SITES: PlantationSite[] = [
  {
    id: 'community-park',
    name: 'Community Park',
    areaLabel: 'Punjabi Bagh',
    distanceKm: 0.8,
    baseAreaSqM: 1200,
    sunlight: 'High',
    waterAccess: 'Yes (borewell nearby)',
    suitability: 92,
    tag: 'Best Match',
    image: '/images/green-movement-bg.jpg',
    mapPos: { x: 29, y: 46 },
  },
  {
    id: 'green-belt',
    name: 'Green Belt Zone',
    areaLabel: 'Punjabi Bagh East',
    distanceKm: 1.2,
    baseAreaSqM: 1450,
    sunlight: 'Full Sun',
    waterAccess: 'Partial (tanker)',
    suitability: 86,
    tag: 'High Canopy',
    image: '/images/collective-impact-bg.jpg',
    mapPos: { x: 74, y: 28 },
  },
  {
    id: 'vacant-plot',
    name: 'Vacant Civic Plot',
    areaLabel: 'Club Road Side',
    distanceKm: 1.5,
    baseAreaSqM: 980,
    sunlight: 'Moderate–High',
    waterAccess: 'Yes (canal line)',
    suitability: 81,
    tag: 'Fast Start',
    image: '/images/reward-nursery.jpg',
    mapPos: { x: 64, y: 74 },
  },
];

export const TREE_SPECIES: TreeSpeciesOption[] = [
  {
    id: 'neem',
    commonName: 'Neem',
    scientificName: 'Azadirachta indica',
    badge: 'Best Fit',
    reason: 'Hardy native shade tree with strong air-purification and drought tolerance in Delhi NCR.',
    costMinPerUnit: 180,
    costMaxPerUnit: 250,
    spacing: '~ 3 m × 3 m',
  },
  {
    id: 'peepal',
    commonName: 'Peepal',
    scientificName: 'Ficus religiosa',
    badge: 'High Survival',
    reason: 'High oxygen release and resilient root system suited for wide park boundaries.',
    costMinPerUnit: 195,
    costMaxPerUnit: 265,
    spacing: '~ 4 m × 4 m',
  },
  {
    id: 'jamun',
    commonName: 'Jamun',
    scientificName: 'Syzygium cumini',
    badge: 'Pollution Control',
    reason: 'Dense evergreen foliage that traps particulate dust and supports urban birds.',
    costMinPerUnit: 210,
    costMaxPerUnit: 280,
    spacing: '~ 3.5 m × 3.5 m',
  },
  {
    id: 'arjun',
    commonName: 'Arjun',
    scientificName: 'Terminalia arjuna',
    badge: 'Native & Durable',
    reason: 'Thrives along moisture corridors and green belts with strong structural stability.',
    costMinPerUnit: 205,
    costMaxPerUnit: 270,
    spacing: '~ 3.5 m × 3.5 m',
  },
];

export const SAPLING_SUPPLIERS: SaplingSupplier[] = [
  {
    id: 'delhi-green-nursery',
    name: 'Delhi Green Nursery',
    distanceKm: 2.3,
    area: 'Punjabi Bagh',
    samplePrice: 120,
    speciesNote: 'Neem, Peepal, Jamun • Sample listing',
    image: '/images/reward-nursery.jpg',
  },
  {
    id: 'urban-plantation',
    name: 'Urban Plantation Nurseries',
    distanceKm: 4.1,
    area: 'Rajouri Garden',
    samplePrice: 110,
    speciesNote: 'Native species • Bulk estimate',
    image: '/images/opp-tree-plantation.jpg',
  },
];

export const PROJECT_DURATION_OPTIONS = [
  '28 Dec 2026 – 31 Jan 2027',
  '10 Jan 2027 – 15 Feb 2027',
  '01 Feb 2027 – 30 Mar 2027',
  'Monsoon Season (Jul – Sep 2027)',
];

export const TARGET_UNITS = ['Trees', 'Saplings', 'Clusters'] as const;
