import { ArrowRight, Clock, Droplets, Recycle, Sprout } from 'lucide-react';
import { PROFILE_ACTIVITIES } from '../data/profileData';

interface RecentActivityTimelineProps {
  compact?: boolean;
  onViewAll?: () => void;
}

function ActivityIcon({ icon }: { icon: (typeof PROFILE_ACTIVITIES)[number]['icon'] }) {
  if (icon === 'sprout') return <Sprout className="h-4 w-4 text-[#15803d]" />;
  if (icon === 'recycle') return <Recycle className="h-4 w-4 text-[#16a34a]" />;
  return <Droplets className="h-4 w-4 text-[#0284c7]" />;
}

/** Chronological Recent Activity timeline matching reference. */
export default function RecentActivityTimeline({
  compact = true,
  onViewAll,
}: RecentActivityTimelineProps) {
  return (
    <section className="h-full rounded-[22px] border-[1.5px] border-[#b7dec4] bg-white p-4 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.22)] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[17.5px] font-black text-[#091f24]">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
            <Clock className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span>Recent Activity</span>
        </h2>
        {compact && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <ul className="relative mt-4 space-y-3.5 pl-6">
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-[9px] top-4 w-0.5 bg-[#b7dec4]"
        />
        {PROFILE_ACTIVITIES.map((act) => (
          <li key={act.id} className="relative flex items-center justify-between gap-3">
            <span className="absolute -left-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#16a34a] shadow-sm" />
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eefaf1]">
                <ActivityIcon icon={act.icon} />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[13px] font-extrabold text-[#0d2329]">{act.title}</p>
                <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#526c70]">
                  {act.location} &bull; {act.timeAgo}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#e6f7eb] px-3 py-1 text-[11.5px] font-extrabold text-[#14532d]">
              {act.pointsLabel}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
