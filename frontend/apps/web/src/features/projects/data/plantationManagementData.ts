export type ContributorStatus = 'confirmed' | 'needs_signoff' | 'missing_proof' | 'no_show';
export type ContributorFilter = 'all' | 'needs_signoff' | 'confirmed' | 'missing_or_noshow';

export interface ContributorRecord {
  id: string;
  avatarId: string;
  name: string;
  role: 'Watering Crew' | 'Tree Guard Setup';
  summary: string;
  statusNote: string;
  gpsLabel?: string;
  timeLabel?: string;
  evidenceImage?: string;
  evidenceAlt?: string;
  status: ContributorStatus;
  rewardPoints: number;
}

export const INITIAL_CONTRIBUTORS: ContributorRecord[] = [
  {
    id: 'aditi-sharma',
    avatarId: 'aditi',
    name: 'Aditi Sharma',
    role: 'Watering Crew',
    summary: 'Watered 3 saplings',
    statusNote: 'GPS Verified (11m) · 8:15 AM',
    gpsLabel: 'GPS Verified (11m)',
    timeLabel: '8:15 AM',
    evidenceImage: '/images/opp-tree-plantation.jpg',
    evidenceAlt: 'Aditi Sharma watering three saplings in Green Park',
    status: 'confirmed',
    rewardPoints: 15,
  },
  {
    id: 'rohan-verma',
    avatarId: 'rohan',
    name: 'Rohan Verma',
    role: 'Tree Guard Setup',
    summary: 'Installed 3 bamboo guards',
    statusNote: 'GPS Verified (8m) · 9:05 AM',
    gpsLabel: 'GPS Verified (8m)',
    timeLabel: '9:05 AM',
    evidenceImage: '/images/reward-nursery.jpg',
    evidenceAlt: 'Bamboo tree guards installed around saplings by Rohan Verma',
    status: 'needs_signoff',
    rewardPoints: 15,
  },
  {
    id: 'kabir-das',
    avatarId: 'kunal',
    name: 'Kabir Das',
    role: 'Watering Crew',
    summary: 'Joined drive 3 hours ago',
    statusNote: 'No live GPS or photo proof submitted',
    status: 'missing_proof',
    rewardPoints: 15,
  },
];
