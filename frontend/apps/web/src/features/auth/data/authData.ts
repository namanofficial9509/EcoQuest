export type AccountType = 'individual' | 'organization';

export interface CountryCodeOption {
  code: string;
  iso: string;
  label: string;
}

export const ORGANIZATION_TYPES = [
  'Company / Corporate',
  'School',
  'College / University',
  'NGO / Non-profit',
  'RWA / Community Group',
  'Government Organization',
] as const;

export const COUNTRY_CODES: CountryCodeOption[] = [
  { code: '+91', iso: 'IN', label: 'India (+91)' },
  { code: '+1', iso: 'US', label: 'United States (+1)' },
  { code: '+44', iso: 'GB', label: 'United Kingdom (+44)' },
  { code: '+61', iso: 'AU', label: 'Australia (+61)' },
  { code: '+65', iso: 'SG', label: 'Singapore (+65)' },
  { code: '+971', iso: 'AE', label: 'UAE (+971)' },
  { code: '+49', iso: 'DE', label: 'Germany (+49)' },
];

export const AUTH_FEATURES = [
  {
    id: 'take-action',
    title: 'Take Action',
    description: 'Join real environmental initiatives',
    icon: 'sprout' as const,
  },
  {
    id: 'earn-points',
    title: 'Earn EcoPoints',
    description: 'Get rewarded for your impact',
    icon: 'trophy' as const,
  },
  {
    id: 'grow-together',
    title: 'Grow Together',
    description: 'Collaborate with a like-minded community',
    icon: 'users' as const,
  },
];
