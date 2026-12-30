import { Infinity as InfinityIcon, Layers, Sprout, Trophy } from 'lucide-react';
import { FEATURE_STRIP_ITEMS } from '../data/landingData';
import type { FeatureStripItem } from '../../../types/landing';

function StripIcon({ icon }: { icon: FeatureStripItem['icon'] }) {
  const cls =
    'h-8 w-8 text-[#36ba28] transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3';
  if (icon === 'sprout') return <Sprout className={cls} strokeWidth={2.1} />;
  if (icon === 'layers') return <Layers className={cls} strokeWidth={2.1} />;
  if (icon === 'trophy') return <Trophy className={cls} strokeWidth={2.1} />;
  return <InfinityIcon className={cls} strokeWidth={2.1} />;
}

/**
 * Wide four-item feature strip seated cleanly along the bottom of the Hero section.
 * Desktop: single cohesive rounded white bar with 4 equal columns.
 * Mobile: horizontally swipeable snap cards with smooth hover elevation.
 */
export default function FeatureStrip() {
  return (
    <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 py-2 sm:mx-0 sm:overflow-visible sm:rounded-3xl sm:border sm:border-white/90 sm:bg-white/85 sm:p-2 sm:shadow-eco-card sm:backdrop-blur-md lg:grid lg:grid-cols-4 lg:gap-0 lg:px-3">
      {FEATURE_STRIP_ITEMS.map((item, idx) => (
        <div
          key={item.id}
          className={`group flex min-w-[240px] shrink-0 cursor-pointer items-center gap-4 rounded-2xl border border-[#e3efe7] bg-white px-5 py-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-eco-hover sm:min-w-0 sm:flex-1 sm:border-0 sm:bg-transparent sm:shadow-none sm:hover:bg-white ${
            idx > 0 ? 'lg:border-l lg:border-[#e6f0ea]' : ''
          }`}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eefaf0] transition-colors duration-300 group-hover:bg-[#dcf7e1]">
            <StripIcon icon={item.icon} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-bold leading-snug text-[#0d2329]">
              {item.title}
            </h3>
            <p className="mt-0.5 text-[12.5px] leading-snug text-[#4d676c]">
              {item.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
