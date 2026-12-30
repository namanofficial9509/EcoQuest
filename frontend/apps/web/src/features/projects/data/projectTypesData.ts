export type ProjectTypeId = 'plantation' | 'cleanup' | 'recycling' | 'awareness';

export interface ProjectTypeOption {
  id: ProjectTypeId;
  title: string;
  description: string;
  features: [string, string, string];
  ctaLabel: string;
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  iconColor: string;
  visualType: 'plantation' | 'cleanup' | 'recycling' | 'awareness';
}

export interface AISuggestionItem {
  id: string;
  typeId: ProjectTypeId;
  title: string;
  location: string;
  estimatedImpact: string;
  recommendedVolunteers: string;
  reason: string;
}

export const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'plantation',
    title: 'Plantation',
    description:
      'Drive tree plantation, increase green cover and improve air quality in your area.',
    features: [
      'Plant trees at suitable locations.',
      'Get AI recommendations (location, species, cost).',
      'Invite contributors for planting and maintenance.',
    ],
    ctaLabel: 'Create Plantation Project',
    cardBg: 'linear-gradient(125deg, #f3fcf4 0%, #e7f9ea 55%, #d6f3dc 100%)',
    cardBorder: '#cdecd3',
    iconBg: 'bg-white text-[#1da832]',
    iconColor: '#1da832',
    visualType: 'plantation',
  },
  {
    id: 'cleanup',
    title: 'Cleanup Drive',
    description:
      'Organize a cleanliness drive to remove waste and restore natural spaces.',
    features: [
      'Clean parks, streets, rivers or lakes.',
      'Mobilize volunteers and track waste collected.',
      'Create recurring cleanup campaigns.',
    ],
    ctaLabel: 'Create Cleanup Project',
    cardBg: 'linear-gradient(125deg, #f2f9ff 0%, #e6f3ff 55%, #d5eafc 100%)',
    cardBorder: '#c9e2f7',
    iconBg: 'bg-white text-[#0284c7]',
    iconColor: '#0284c7',
    visualType: 'cleanup',
  },
  {
    id: 'recycling',
    title: 'Recycle & Waste Management',
    description:
      'Promote recycling, upcycling and responsible waste disposal.',
    features: [
      'Set up recycling or collection drives.',
      'Encourage segregation and waste reduction.',
      'Partner with local recyclers and NGOs.',
    ],
    ctaLabel: 'Create Recycling Project',
    cardBg: 'linear-gradient(125deg, #fdfdf2 0%, #f5f9e6 55%, #e8f3d5 100%)',
    cardBorder: '#dce9c6',
    iconBg: 'bg-white text-[#16a34a]',
    iconColor: '#16a34a',
    visualType: 'recycling',
  },
  {
    id: 'awareness',
    title: 'Awareness Campaign',
    description:
      'Spread environmental awareness and drive behavior change in the community.',
    features: [
      'Run workshops, rallies or education drives.',
      'Create digital and on-ground campaigns.',
      'Engage schools, colleges and local groups.',
    ],
    ctaLabel: 'Create Awareness Project',
    cardBg: 'linear-gradient(125deg, #f8f5ff 0%, #efeafd 55%, #e4dcfa 100%)',
    cardBorder: '#d9cef5',
    iconBg: 'bg-white text-[#7c3aed]',
    iconColor: '#7c3aed',
    visualType: 'awareness',
  },
];

export const AI_SUGGESTIONS: AISuggestionItem[] = [
  {
    id: 'ai-neem-corridor',
    typeId: 'plantation',
    title: 'Native Neem & Arjun Shade Corridor',
    location: 'Green Park Extension, Delhi',
    estimatedImpact: '120 trees • ~480 kg CO₂/yr',
    recommendedVolunteers: '18–25 volunteers',
    reason: 'High heat-island index and available park boundary soil beds nearby.',
  },
  {
    id: 'ai-drain-cleanup',
    typeId: 'cleanup',
    title: 'Weekend Yamuna Bank Plastic Sweep',
    location: 'Wazirabad Ghat, Delhi',
    estimatedImpact: 'Est. 180 kg waste removed',
    recommendedVolunteers: '25–40 volunteers',
    reason: 'Strong recent community engagement on river cleanup drives in North Delhi.',
  },
  {
    id: 'ai-ewaste-camp',
    typeId: 'recycling',
    title: 'Neighborhood E-Waste & Plastic Drop Camp',
    location: 'Dwarka Sector 10, Delhi',
    estimatedImpact: 'Est. 95 kg recyclables diverted',
    recommendedVolunteers: '10–15 volunteers',
    reason: 'High residential density with limited weekend doorstep e-waste collection.',
  },
  {
    id: 'ai-campus-zero-waste',
    typeId: 'awareness',
    title: 'Zero-Waste Campus Workshop Series',
    location: 'IGDTU & Nearby Colleges',
    estimatedImpact: '300+ students reached',
    recommendedVolunteers: '8–12 organizers',
    reason: 'Ideal upcoming semester window for student-led sustainability pledges.',
  },
];
