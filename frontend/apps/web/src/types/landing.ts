export interface OpportunityCardItem {
  id: string;
  title: string;
  subtitle: string;
  points: string;
  status: 'Available' | 'Pending' | 'Open';
  icon: 'water' | 'verify' | 'cleanup';
  positionClass: string;
  animationClass: string;
  metaIcon: 'pin' | 'users';
}

export interface HeroStatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  icon: 'tree' | 'users' | 'layers' | 'leaf';
}

export interface FeatureStripItem {
  id: string;
  title: string;
  description: string;
  icon: 'sprout' | 'layers' | 'trophy' | 'infinity';
}

export interface StepItem {
  id: string;
  number: number;
  title: string;
  description: string;
  image: string;
  alt: string;
}

export interface ExploreOpportunityItem {
  id: string;
  title: string;
  icon: 'sprout' | 'waves' | 'recycle' | 'flower' | 'pin';
  image: string;
  alt: string;
}

export interface PlatformHighlightItem {
  id: string;
  title: string;
  description: string;
  icon: 'zap' | 'layers' | 'shield' | 'trophy' | 'users' | 'sprout';
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  rating: number;
  quote: string;
  avatar: string;
}
