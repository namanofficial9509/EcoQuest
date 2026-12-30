import {
  ArrowRight,
  Award,
  Droplets,
  Leaf,
  Lock,
  Recycle,
  Sprout,
  Star,
  Users,
} from 'lucide-react';
import { PROFILE_BADGES } from '../data/profileData';

interface AchievementGridProps {
  compact?: boolean;
  onViewAll?: () => void;
}

function BadgeIcon({ icon }: { icon: (typeof PROFILE_BADGES)[number]['icon'] }) {
  const cls = 'h-6 w-6 text-white';
  if (icon === 'leaf') return <Leaf className={cls} strokeWidth={2.5} />;
  if (icon === 'sprout') return <Sprout className={cls} strokeWidth={2.5} />;
  if (icon === 'droplet') return <Droplets className={cls} strokeWidth={2.5} />;
  if (icon === 'recycle') return <Recycle className={cls} strokeWidth={2.5} />;
  if (icon === 'users') return <Users className={cls} strokeWidth={2.5} />;
  return <Star className={cls} strokeWidth={2.5} />;
}

/** Colorful dimensional Badges & Achievements grid (compact on Overview, detailed on Badges tab). */
export default function AchievementGrid({ compact = true, onViewAll }: AchievementGridProps) {
  return (
    <section className="rounded-[22px] border-[1.5px] border-[#b7dec4] bg-white p-4 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.22)] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[17.5px] font-black text-[#091f24]">
          <Award className="h-5 w-5 text-[#d97706]" strokeWidth={2.6} />
          <span>Badges &amp; Achievements</span>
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

      <div
        className={`mt-4 grid gap-3 ${
          compact ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {PROFILE_BADGES.map((b) => (
          <div
            key={b.id}
            className={`flex flex-col items-center rounded-2xl border p-3 text-center transition-transform hover:-translate-y-0.5 ${
              b.unlocked
                ? 'border-[#e0efe5] bg-[#f8fcfa]'
                : 'border-[#e2e8f0] bg-[#f8fafc] opacity-80'
            }`}
          >
            <div className="relative">
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${
                  b.unlocked ? b.bgClass : 'from-[#cbd5e1] to-[#94a3b8]'
                } shadow-[0_8px_18px_-6px_rgba(10,40,24,0.35)] ring-4 ${
                  b.unlocked ? b.ringClass : 'ring-[#e2e8f0]'
                }`}
              >
                <BadgeIcon icon={b.icon} />
              </span>
              {!b.unlocked && (
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#64748b] shadow ring-1 ring-[#cbd5e1]">
                  <Lock className="h-3 w-3" />
                </span>
              )}
            </div>
            <p className="mt-2.5 text-[11.5px] font-extrabold leading-tight text-[#0d2329]">
              {b.title}
            </p>
            {!compact && (
              <p className="mt-1 text-[11px] leading-snug text-[#526c70]">{b.description}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
