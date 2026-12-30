import { Link } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, Recycle, Star, Trees } from 'lucide-react';
import { RECENT_ACHIEVEMENTS } from '../data/questsData';

function BadgeIcon({ icon }: { icon: 'tree' | 'recycle' | 'star' }) {
  const cls = 'h-5 w-5 text-white';
  if (icon === 'tree') return <Trees className={cls} />;
  if (icon === 'recycle') return <Recycle className={cls} />;
  return <Star className={`${cls} fill-white/90`} />;
}

/** Reusable Recent Achievements list linking to /app/rewards. */
export default function RecentAchievements() {
  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#15803d]" />
          <h2 className="text-[16.5px] font-extrabold text-[#0d2329]">Recent Achievements</h2>
        </div>
        <Link
          to="/app/rewards"
          className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0e6b35] hover:underline"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="mt-4 space-y-3">
        {RECENT_ACHIEVEMENTS.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl p-1.5 transition-colors hover:bg-[#f4fbf6]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.bgClass} shadow-sm ring-2 ring-white`}
              >
                <BadgeIcon icon={item.icon} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold text-[#0d2329]">{item.title}</p>
                <p className="truncate text-[11.5px] text-[#526c70]">{item.subtitle}</p>
              </div>
            </div>
            <CheckCircle2 className="h-5 w-5 shrink-0 fill-[#16a34a] text-white" />
          </li>
        ))}
      </ul>
    </section>
  );
}
