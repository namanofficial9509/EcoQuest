import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Leaf,
  Lock,
  Recycle,
  ShieldCheck,
  Star,
  Trees,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  CURRENT_USER,
  LEADERBOARD_ENTRIES,
  type AchievementItem,
} from '../data/dashboardData';

function AchievementGlyph({ item }: { item: AchievementItem }) {
  const cls = 'h-6 w-6 text-white';
  if (!item.unlocked) {
    return item.icon === 'users' ? (
      <Users className="h-5 w-5 text-[#7c8c96]" />
    ) : (
      <Star className="h-5 w-5 text-[#7c8c96]" />
    );
  }
  if (item.icon === 'leaf') return <Leaf className={`${cls} fill-white/85`} />;
  if (item.icon === 'tree') return <Trees className={cls} />;
  if (item.icon === 'recycle') return <Recycle className={cls} />;
  return <Star className={cls} />;
}

/**
 * Reusable right-side gamification stack shared across Home Dashboard and Explore Opportunities:
 * 1. Level 4 — EcoExplorer progress card
 * 2. Leaderboard preview card
 * 3. Achievements 3/5 Unlocked card
 */
export default function GamificationSidebarWidgets() {
  const [selectedBadge, setSelectedBadge] = useState<AchievementItem | null>(null);
  const xpPercent = Math.round((CURRENT_USER.xp / CURRENT_USER.xpMax) * 100);

  return (
    <div className="space-y-5">
      {/* Level Progress Card */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0e6b38] via-[#0a522a] to-[#06381c] p-5 text-white shadow-[0_18px_36px_-14px_rgba(7,60,38,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#64f568]/20 blur-[36px]"
        />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#facc15]/80 bg-gradient-to-br from-[#28a83c] to-[#0d5424] shadow-md">
            <ShieldCheck className="h-8 w-8 fill-[#4ade80]/30 text-[#bef264]" strokeWidth={2.1} />
          </div>
          <div>
            <h2 className="text-[19px] font-extrabold leading-tight">
              Level {CURRENT_USER.level} &mdash; {CURRENT_USER.title}
            </h2>
            <p className="mt-0.5 text-[13px] font-medium text-emerald-100/90">
              {CURRENT_USER.xp.toLocaleString()} / {CURRENT_USER.xpMax.toLocaleString()} XP &bull;{' '}
              {xpPercent}%
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-4 h-3 w-full overflow-hidden rounded-full bg-[#042312]/80 p-0.5 ring-1 ring-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#facc15] via-[#fde047] to-[#f59e0b] shadow-[0_0_12px_rgba(250,204,21,0.75)] transition-all duration-500"
            style={{ width: `${xpPercent}%` }}
          />
        </div>

        <div className="relative z-10 mt-4 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef9c3] px-4 py-1.5 text-[12.5px] font-bold text-[#3f2c04] shadow-sm">
            <Zap className="h-3.5 w-3.5 fill-[#eab308] text-[#ca8a04]" />
            <span>{CURRENT_USER.multiplier}</span>
          </span>
        </div>
      </section>

      {/* Leaderboard Card */}
      <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 fill-[#fde047] text-[#ca8a04]" />
            <h2 className="text-[17px] font-extrabold text-[#0d2329]">Leaderboard</h2>
          </div>
          <Link
            to="/app/leaderboard"
            className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ul className="mt-3.5 space-y-2">
          {LEADERBOARD_ENTRIES.slice(0, 4).map((entry) => (
            <li
              key={entry.rank}
              className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 transition-colors ${
                entry.isCurrentUser
                  ? 'bg-[#dcf7d6] font-bold text-[#08381d] ring-1 ring-[#a7e6a3]'
                  : 'hover:bg-[#f4fbf6]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="w-4 text-[13.5px] font-extrabold text-[#0d2329]">
                  {entry.rank}
                </span>
                {entry.delta && (
                  <span className="text-[11px] font-bold text-[#15803d]">▲{entry.delta}</span>
                )}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${entry.avatarBg} text-[11px] font-bold text-white ring-2 ring-white`}
                >
                  {entry.initials}
                </div>
                <span className="truncate text-[13.5px] font-semibold text-[#0d2329]">
                  {entry.name}
                </span>
              </div>
              <span className="shrink-0 text-[13px] font-extrabold text-[#0e6b35]">
                {entry.points.toLocaleString()} EP
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Achievements Card */}
      <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#f59e0b]" />
            <h2 className="text-[17px] font-extrabold text-[#0d2329]">Achievements</h2>
          </div>
          <span className="rounded-full bg-[#e3f7e8] px-2.5 py-0.5 text-[11.5px] font-bold text-[#116530]">
            3/5 Unlocked
          </span>
        </div>

        <div className="mt-4 grid grid-cols-5 gap-2 text-center">
          {ACHIEVEMENTS.map((item) => {
            const selected = selectedBadge?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedBadge(selected ? null : item)}
                className="group flex flex-col items-center focus:outline-none"
              >
                <div
                  className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${item.bgClass} ring-[3px] ${item.ringClass} transition-transform duration-200 group-hover:scale-110 ${
                    selected ? 'scale-110' : ''
                  }`}
                >
                  <AchievementGlyph item={item} />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-2 ring-white ${
                      item.unlocked ? 'bg-[#16a34a] text-white' : 'bg-[#64748b] text-white'
                    }`}
                  >
                    {item.unlocked ? (
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2.8} />
                    ) : (
                      <Lock className="h-2.5 w-2.5" strokeWidth={2.5} />
                    )}
                  </span>
                </div>
                <span className="mt-2 text-[10.5px] font-semibold leading-tight text-[#2d464c]">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        {selectedBadge && (
          <div className="mt-3.5 rounded-xl border border-[#dcebe2] bg-[#f3fbf6] px-3 py-2 text-[12px] text-[#284a3d]">
            <span className="font-bold">{selectedBadge.title}:</span> {selectedBadge.description}
          </div>
        )}
      </section>
    </div>
  );
}
