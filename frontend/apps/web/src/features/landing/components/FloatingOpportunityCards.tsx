import { MapPin, ShieldCheck, Sprout, Users, Waves } from 'lucide-react';
import { FLOATING_OPPORTUNITY_CARDS } from '../data/landingData';
import type { OpportunityCardItem } from '../../../types/landing';

function CardBadgeIcon({ icon }: { icon: OpportunityCardItem['icon'] }) {
  if (icon === 'water') {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f7ea] text-[#28a82c]">
        <Sprout className="h-5 w-5" strokeWidth={2.2} />
      </div>
    );
  }
  if (icon === 'verify') {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6f7ea] text-[#28a82c]">
        <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
      </div>
    );
  }
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e5f6fc] text-[#1796c9]">
      <Waves className="h-5 w-5" strokeWidth={2.2} />
    </div>
  );
}

function StatusPill({ status }: { status: OpportunityCardItem['status'] }) {
  const styles =
    status === 'Pending'
      ? 'bg-[#fff0a8] text-[#7c5b00]'
      : status === 'Open'
      ? 'bg-[#56ea64] text-[#0b471b]'
      : 'bg-[#7cf068] text-[#0b471b]';

  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight ${styles}`}>
      {status}
    </span>
  );
}

interface OpportunityCardProps {
  card: OpportunityCardItem;
  className?: string;
}

function GlassOpportunityCard({ card, className = '' }: OpportunityCardProps) {
  return (
    <div
      className={`eco-glass-card group cursor-pointer rounded-2xl p-3.5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-eco-hover ${className}`}
    >
      <div className="flex items-start gap-3">
        <CardBadgeIcon icon={card.icon} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="whitespace-nowrap text-[13px] font-bold leading-snug text-[#0d2329]">
              {card.title}
            </h3>
            <StatusPill status={card.status} />
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] font-medium text-[#4e676c]">
            {card.metaIcon === 'pin' ? (
              <MapPin className="h-3 w-3 shrink-0 text-[#5e7b80]" />
            ) : (
              <Users className="h-3 w-3 shrink-0 text-[#5e7b80]" />
            )}
            <span className="truncate">{card.subtitle}</span>
          </p>
          <p className="mt-1.5 text-[12.5px] font-extrabold text-[#167d38]">{card.points}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders the 3 floating opportunity cards ONCE:
 * - On lg+ desktop: positioned cleanly around the 3D Eco-Island with gentle float animations.
 * - On mobile/tablet: rendered neatly in a grid list beneath the island (zero overlap/clipping).
 */
export function DesktopFloatingCards() {
  return (
    <div className="pointer-events-none absolute inset-0 hidden lg:block">
      {FLOATING_OPPORTUNITY_CARDS.map((card) => (
      <div
        key={card.id}
        className={`pointer-events-auto absolute z-20 w-[262px] xl:w-[278px] ${card.positionClass} ${card.animationClass}`}
      >
          <GlassOpportunityCard card={card} />
        </div>
      ))}
    </div>
  );
}

export function MobileOpportunityCardList() {
  return (
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:hidden">
      {FLOATING_OPPORTUNITY_CARDS.map((card) => (
        <GlassOpportunityCard key={`mobile-${card.id}`} card={card} />
      ))}
    </div>
  );
}
