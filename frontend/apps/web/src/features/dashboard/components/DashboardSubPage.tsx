import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Coins, Gift, MapPin, ShieldCheck, Trophy } from 'lucide-react';
import {
  ACHIEVEMENTS,
  LEADERBOARD_ENTRIES,
  RECOMMENDED_OPPORTUNITIES,
  type OpportunityCategory,
} from '../data/dashboardData';
import type { DashboardOutletContext } from './DashboardLayout';

/** Cohesive logged-in sub-pages rendered inside DashboardLayout for every sidebar route. */
export function ExplorePage() {
  const { showToast } = useOutletContext<DashboardOutletContext>();
  const [filter, setFilter] = useState<OpportunityCategory>('All');
  const items =
    filter === 'All'
      ? RECOMMENDED_OPPORTUNITIES
      : RECOMMENDED_OPPORTUNITIES.filter((o) => o.category === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold text-[#0d2329]">Explore Opportunities</h1>
          <p className="text-[14px] text-[#4a656a]">
            Discover plantation drives, cleanups, and verification tasks near you.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['All', 'Plantation', 'Maintenance', 'Verification'] as OpportunityCategory[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                filter === t
                  ? 'bg-[#0e6b35] text-white'
                  : 'border border-[#d6e7dd] bg-white text-[#3b555a] hover:bg-[#edf9f1]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-[#dcebe2] bg-white shadow-eco-card transition-transform hover:-translate-y-1"
          >
            <img src={item.image} alt={item.alt} className="h-40 w-full object-cover" />
            <div className="p-4">
              <span className="rounded-full bg-[#e6f7ea] px-2.5 py-0.5 text-[11px] font-bold text-[#116530]">
                {item.category}
              </span>
              <h2 className="mt-2 text-[16px] font-bold text-[#0d2329]">{item.title}</h2>
              <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-[#526c70]">
                <MapPin className="h-3.5 w-3.5 text-[#1e7840]" />
                {item.location}
              </p>
              <div className="mt-3.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-extrabold text-[#147a32]">
                  <Coins className="h-4 w-4 text-[#ca8a04]" />+{item.points} EP
                </span>
                <button
                  type="button"
                  onClick={() => showToast(`Joined "${item.title}" preview.`)}
                  className="rounded-full bg-[#0e6b35] px-4 py-1.5 text-[12.5px] font-bold text-white hover:bg-[#094e26]"
                >
                  Join Quest
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MyQuestsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[26px] font-extrabold text-[#0d2329]">My Quests</h1>
        <p className="text-[14px] text-[#4a656a]">
          Track your active initiatives and pending evidence verifications.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { title: 'Plant 5 Trees in Your Local Area', status: 'In Progress (3/5)', tone: 'bg-[#dcfce7] text-[#14532d]' },
          { title: 'Yamuna Cleanup Photo Verification', status: 'Pending Review', tone: 'bg-[#fef3c7] text-[#92400e]' },
          { title: 'Water 8 Saplings at Punjabi Bagh', status: 'Pending Review', tone: 'bg-[#fef3c7] text-[#92400e]' },
        ].map((q) => (
          <div key={q.title} className="rounded-2xl border border-[#dcebe2] bg-white p-5 shadow-eco-card">
            <span className={`inline-block rounded-full px-3 py-0.5 text-[11.5px] font-bold ${q.tone}`}>
              {q.status}
            </span>
            <h2 className="mt-2.5 text-[16px] font-bold text-[#0d2329]">{q.title}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[#557075]">
              <ShieldCheck className="h-4 w-4 text-[#16a34a]" />
              Verified EcoPoints awarded automatically after approval.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LeaderboardPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-[26px] font-extrabold text-[#0d2329]">
          <Trophy className="h-7 w-7 text-[#eab308]" />
          <span>Leaderboard</span>
        </h1>
        <p className="text-[14px] text-[#4a656a]">Top environmental contributors in Delhi (demo data).</p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#dcebe2] bg-white shadow-eco-card">
        {LEADERBOARD_ENTRIES.map((e) => (
          <div
            key={e.rank}
            className={`flex items-center justify-between border-b border-[#edf4ef] px-5 py-3.5 last:border-b-0 ${
              e.isCurrentUser ? 'bg-[#e3f9df]' : ''
            }`}
          >
            <div className="flex items-center gap-3.5">
              <span className="w-6 text-[15px] font-extrabold text-[#0d2329]">#{e.rank}</span>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${e.avatarBg} text-[12px] font-bold text-white`}
              >
                {e.initials}
              </div>
              <span className="text-[14.5px] font-bold text-[#0d2329]">{e.name}</span>
              {e.delta && (
                <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[11px] font-bold text-[#15803d]">
                  ▲ {e.delta}
                </span>
              )}
            </div>
            <span className="text-[14.5px] font-extrabold text-[#0e6b35]">
              {e.points.toLocaleString()} EP
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RewardsPage() {
  const { showToast } = useOutletContext<DashboardOutletContext>();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-[26px] font-extrabold text-[#0d2329]">
          <Gift className="h-7 w-7 text-[#16a34a]" />
          <span>Rewards &amp; Badges</span>
        </h1>
        <p className="text-[14px] text-[#4a656a]">Redeem your EcoPoints and celebrate unlocked badges.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: 'Sponsor 1 Native Tree', cost: 500 },
          { title: 'EcoQuest Reusable Tote', cost: 1200 },
          { title: 'Verified Green Certificate', cost: 1800 },
        ].map((r) => (
          <div key={r.title} className="rounded-2xl border border-[#dcebe2] bg-white p-5 shadow-eco-card">
            <h2 className="text-[16px] font-bold text-[#0d2329]">{r.title}</h2>
            <p className="mt-1 text-[13px] font-bold text-[#147a32]">{r.cost.toLocaleString()} EP</p>
            <button
              type="button"
              onClick={() => showToast(`Redeemed "${r.title}" (demo preview).`)}
              className="mt-4 w-full rounded-full bg-[#0e6b35] py-2 text-[13px] font-bold text-white hover:bg-[#094e26]"
            >
              Redeem Reward
            </button>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-[#dcebe2] bg-white p-5 shadow-eco-card">
        <h2 className="text-[16px] font-bold text-[#0d2329]">Your Badges (3/5 Unlocked)</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => (
            <div key={a.id} className="rounded-xl border border-[#e3efe7] bg-[#f8fcfa] p-3">
              <p className="text-[13.5px] font-bold text-[#0d2329]">
                {a.title} {a.unlocked ? '✓' : '🔒'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#557075]">{a.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
