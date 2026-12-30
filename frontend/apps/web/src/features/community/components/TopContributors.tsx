import { Link } from 'react-router-dom';
import { ArrowRight, Trophy } from 'lucide-react';
import ContributorAvatar from '../../dashboard/components/ContributorAvatar';
import { TOP_COMMUNITY_CONTRIBUTORS } from '../data/communityData';

/** Right-sidebar monthly Top Contributors card linking to /app/leaderboard. */
export default function TopContributors() {
  const rankBadges = [
    'bg-[#facc15] text-[#713f12]',
    'bg-[#cbd5e1] text-[#334155]',
    'bg-[#fb923c] text-[#7c2d12]',
  ];

  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-[15px] font-extrabold text-[#0d2329]">
          <Trophy className="h-4 w-4 text-[#ca8a04]" strokeWidth={2.5} />
          <span>Top Contributors</span>
        </h2>
        <Link
          to="/app/leaderboard"
          className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#0e6b35] hover:underline"
        >
          <span>Leaderboard</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <p className="mt-0.5 text-[10.5px] font-medium text-[#5e777c]">
        This month (illustrative demo data)
      </p>

      <ul className="mt-3 space-y-2.5">
        {TOP_COMMUNITY_CONTRIBUTORS.map((c, idx) => (
          <li
            key={c.id}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-[#f7fcf9] px-2.5 py-2"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                  rankBadges[idx] || rankBadges[2]
                }`}
              >
                {c.rank}
              </span>
              <ContributorAvatar id={c.id} size="sm" ringClass="ring-white" />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[12.5px] font-extrabold text-[#0d2329]">{c.name}</p>
                <p className="truncate text-[10.5px] font-medium text-[#526c70]">
                  {c.posts} posts &bull; {c.innovations} innovations
                </p>
              </div>
            </div>
            <span className="shrink-0 text-[12px] font-black text-[#127a34]">
              {c.points.toLocaleString()} EP
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
