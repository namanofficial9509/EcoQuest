import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpDown,
  Award,
  Building2,
  ChevronDown,
  Clock,
  Cloud,
  Crown,
  Droplets,
  Flame,
  Leaf,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sprout,
  Star,
  Trees,
  Trophy,
  User,
  Waves,
} from 'lucide-react';
import {
  CATEGORY_LEADERS,
  INDIVIDUAL_LEADERBOARD,
  LEADERBOARD_CATEGORIES,
  LEADERBOARD_LOCATIONS,
  LEADERBOARD_TIMEFRAMES,
  ORGANIZATION_LEADERBOARD,
  TIMEFRAME_FACTOR,
  WEEKLY_CHALLENGE,
  type LeaderboardAccountType,
  type LeaderboardCategory,
  type LeaderboardRow,
  type LeaderboardTimeframe,
} from '../data/leaderboardData';
import type { DashboardOutletContext } from './DashboardLayout';
import ContributorAvatar from './ContributorAvatar';

type SortKey = 'rank' | 'name' | 'level' | 'co2' | 'points';

const CATEGORY_LEADER_IDS: Record<string, string> = {
  'Aditi Sharma': 'aditi',
  'Rohan Verma': 'rohan',
  'Priya Mehta': 'priya',
  'Kunal Yadav': 'kunal',
  'Simran Kaur': 'simran',
};

function CategoryIcon({
  category,
  className = 'h-[18px] w-[18px]',
  active = false,
}: {
  category: LeaderboardCategory;
  className?: string;
  active?: boolean;
}) {
  if (category === 'Plantation')
    return (
      <Leaf
        className={`${className} ${active ? 'fill-[#86efac] text-[#dcfce7]' : 'fill-[#22c55e] text-[#14532d]'}`}
        strokeWidth={2.4}
      />
    );
  if (category === 'Cleanup')
    return (
      <Waves
        className={`${className} ${active ? 'text-[#bae6fd]' : 'text-[#0284c7]'}`}
        strokeWidth={2.8}
      />
    );
  if (category === 'Maintenance')
    return (
      <Droplets
        className={`${className} ${active ? 'fill-[#bae6fd] text-[#e0f2fe]' : 'fill-[#0ea5e9] text-[#0369a1]'}`}
        strokeWidth={2.4}
      />
    );
  if (category === 'Verification')
    return (
      <ShieldCheck
        className={`${className} ${active ? 'fill-[#bbf7d0] text-[#14532d]' : 'fill-[#22c55e] text-[#064e3b]'}`}
        strokeWidth={2.5}
      />
    );
  if (category === 'Awareness')
    return (
      <Megaphone
        className={`${className} ${active ? 'fill-[#d9f99d] text-[#ecfccb]' : 'fill-[#4ade80] text-[#14532d]'}`}
        strokeWidth={2.4}
      />
    );
  return <Trophy className={className} strokeWidth={2.5} />;
}

/** Bold glossy crown icon badges for ranks 1, 2, 3 matching the reference. */
function RankCrown({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <svg viewBox="0 0 38 32" className="mx-auto h-8 w-9 drop-shadow-[0_2px_4px_rgba(202,138,4,0.45)]" aria-label="Rank 1">
        <path
          d="M4 24L2 8l9 6.5L19 3l8 11.5L36 8l-2 16a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 24Z"
          fill="url(#crownGoldBold)"
          stroke="#b45309"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text x="19" y="21.5" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#451a03">
          1
        </text>
        <defs>
          <linearGradient id="crownGoldBold" x1="2" y1="3" x2="36" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffe14d" />
            <stop offset="1" stopColor="#ea9606" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (rank === 2) {
    return (
      <svg viewBox="0 0 38 32" className="mx-auto h-8 w-9 drop-shadow-[0_2px_4px_rgba(71,85,105,0.4)]" aria-label="Rank 2">
        <path
          d="M4 24L2 8l9 6.5L19 3l8 11.5L36 8l-2 16a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 24Z"
          fill="url(#crownSilverBold)"
          stroke="#475569"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text x="19" y="21.5" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#0f172a">
          2
        </text>
        <defs>
          <linearGradient id="crownSilverBold" x1="2" y1="3" x2="36" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f8fafc" />
            <stop offset="1" stopColor="#7b8fa6" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  if (rank === 3) {
    return (
      <svg viewBox="0 0 38 32" className="mx-auto h-8 w-9 drop-shadow-[0_2px_4px_rgba(154,52,18,0.45)]" aria-label="Rank 3">
        <path
          d="M4 24L2 8l9 6.5L19 3l8 11.5L36 8l-2 16a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 24Z"
          fill="url(#crownBronzeBold)"
          stroke="#7c2d12"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text x="19" y="21.5" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#fff7ed">
          3
        </text>
        <defs>
          <linearGradient id="crownBronzeBold" x1="2" y1="3" x2="36" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fb923c" />
            <stop offset="1" stopColor="#9a3412" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center text-[15px] font-black text-[#0d2329]">
      {rank}
    </span>
  );
}

/** Bolder saturated circular level emblems matching the reference screenshot. */
function LevelCell({ row }: { row: LeaderboardRow }) {
  const tone = {
    purple: 'from-[#9333ea] to-[#581c87] ring-[#d8b4fe]',
    blue: 'from-[#2563eb] to-[#1e3a8a] ring-[#bfdbfe]',
    green: 'from-[#16a34a] to-[#065f46] ring-[#86efac]',
    amber: 'from-[#facc15] to-[#b45309] ring-[#fde047]',
  }[row.levelBadgeTone];

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${tone} text-white shadow-md ring-2`}
      >
        {row.levelBadgeTone === 'amber' ? (
          <Star className="h-4 w-4 fill-white text-white" strokeWidth={2.4} />
        ) : (
          <Leaf className="h-4 w-4 fill-white text-white" strokeWidth={2.3} />
        )}
      </span>
      <div className="leading-tight">
        <p className="text-[13px] font-extrabold text-[#0d2329]">Level {row.levelNumber}</p>
        <p className="text-[11px] font-semibold text-[#3f595e]">{row.levelTitle}</p>
      </div>
    </div>
  );
}

function ImpactIcon({ icon }: { icon: LeaderboardRow['primaryImpactIcon'] }) {
  if (icon === 'cleanup')
    return <Waves className="h-[18px] w-[18px] shrink-0 text-[#0284c7]" strokeWidth={2.8} />;
  if (icon === 'care')
    return <Sprout className="h-[18px] w-[18px] shrink-0 fill-[#4ade80] text-[#14532d]" strokeWidth={2.4} />;
  if (icon === 'building')
    return <Building2 className="h-[18px] w-[18px] shrink-0 text-[#15803d]" strokeWidth={2.5} />;
  return <Trees className="h-[18px] w-[18px] shrink-0 fill-[#22c55e] text-[#14532d]" strokeWidth={2.2} />;
}

/**
 * EcoQuest Leaderboard Page (/app/leaderboard) with bold vibrant symbols & larger crisp icons.
 */
export default function LeaderboardPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext<DashboardOutletContext>();

  const [category, setCategory] = useState<LeaderboardCategory>('Overall');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('This Week');
  const [location, setLocation] = useState('Delhi NCR');
  const [accountType, setAccountType] = useState<LeaderboardAccountType>('Individuals');
  const [sortKey, setSortKey] = useState<SortKey>('points');
  const [sortAsc, setSortAsc] = useState(false);

  const computedRows = useMemo(() => {
    const source =
      accountType === 'Individuals' ? INDIVIDUAL_LEADERBOARD : ORGANIZATION_LEADERBOARD;
    const tfFactor = TIMEFRAME_FACTOR[timeframe];

    const scaled = source
      .filter((r) => location === 'Delhi NCR' || r.zone === location)
      .map((r) => {
        const catMult = r.categoryMultipliers[category];
        const pts = Math.round(r.ecoPoints * catMult * (tfFactor === 1 ? 1 : tfFactor * 0.45));
        const co2 = Math.round(r.co2Kg * (tfFactor === 1 ? 1 : tfFactor * 0.45));
        return { ...r, computedPoints: pts, computedCo2: co2 };
      });

    const ranked = scaled
      .slice()
      .sort((a, b) => b.computedPoints - a.computedPoints)
      .map((r, i) => ({ ...r, computedRank: i + 1 }));

    return ranked.sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortKey === 'rank') return (a.computedRank - b.computedRank) * dir;
      if (sortKey === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortKey === 'level') return (a.levelNumber - b.levelNumber) * dir;
      if (sortKey === 'co2') return (a.computedCo2 - b.computedCo2) * dir;
      return (a.computedPoints - b.computedPoints) * dir;
    });
  }, [accountType, category, location, sortAsc, sortKey, timeframe]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(key === 'name' || key === 'rank');
    }
  };

  return (
    <div className="space-y-4">
      {/* Scenic Forest Banner Header */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#dcebe2] bg-[#e9f7ee] px-5 py-5 shadow-eco-card sm:px-6 sm:py-6">
        <img
          src="/images/green-movement-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(245, 252, 248, 0.96) 0%, rgba(238, 250, 243, 0.88) 42%, rgba(220, 245, 232, 0.35) 70%, rgba(210, 240, 224, 0.08) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[540px]">
          <h1 className="flex items-center gap-2.5 text-[30px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[36px]">
            <span>Leaderboard</span>
            <Trophy
              className="h-9 w-9 fill-[#facc15] text-[#92400e] drop-shadow-[0_3px_6px_rgba(202,138,4,0.45)]"
              strokeWidth={2.3}
            />
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-[14px] font-semibold text-[#1e4334] sm:text-[15px]">
            <span>Meet the top EcoQuesters driving real environmental impact.</span>
            <Sprout className="h-[18px] w-[18px] shrink-0 fill-[#4ade80] text-[#14532d]" strokeWidth={2.4} />
          </p>
        </div>
      </section>

      {/* Main Content + Right 3 Cards */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-8">
          {/* Category Filter Pills with Larger Bold Filled Icons */}
          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5">
            {LEADERBOARD_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                    active
                      ? 'bg-[#0f6c30] text-white shadow-[0_6px_14px_-6px_rgba(15,108,48,0.55)]'
                      : 'border border-[#dcebe2] bg-white text-[#143628] hover:border-[#9ed6b0] hover:bg-[#effaf2]'
                  }`}
                >
                  {cat !== 'Overall' && (
                    <CategoryIcon category={cat} active={active} className="h-[18px] w-[18px]" />
                  )}
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Timeframe Pills | Location Dropdown | Individuals / Organizations */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-full border border-[#dcebe2] bg-white p-0.5 shadow-sm">
              {LEADERBOARD_TIMEFRAMES.map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-full px-3.5 py-1 text-[12.5px] font-bold transition-colors ${
                      active
                        ? 'bg-[#0f6c30] text-white'
                        : 'text-[#203c40] hover:text-[#0d3b26]'
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>

            <div className="hidden h-5 w-px bg-[#d6e4dc] sm:block" aria-hidden="true" />

            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-[#0d2329] text-white"
                strokeWidth={2.2}
              />
              <select
                aria-label="Filter leaderboard by location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-9 appearance-none rounded-full border border-[#dcebe2] bg-white pl-8 pr-8 text-[12.5px] font-bold text-[#0d2329] shadow-sm focus:border-[#16803c] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
              >
                {LEADERBOARD_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0d2329]" strokeWidth={2.6} />
            </div>

            <div className="inline-flex items-center rounded-full border border-[#dcebe2] bg-white p-0.5 shadow-sm">
              {(['Individuals', 'Organizations'] as LeaderboardAccountType[]).map((type) => {
                const active = accountType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAccountType(type)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold transition-colors ${
                      active
                        ? 'bg-[#1a8a35] text-white'
                        : 'text-[#203c40] hover:text-[#0d3b26]'
                    }`}
                  >
                    {type === 'Individuals' ? (
                      <User className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      <Building2 className="h-4 w-4" strokeWidth={2.4} />
                    )}
                    <span>{type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Exact Reference Leaderboard Table */}
          <div className="overflow-hidden rounded-[22px] border border-[#dcebe2] bg-white shadow-eco-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[630px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#e4f0e8] bg-[#e9f7ec] text-[12.5px] font-extrabold text-[#0b3320]">
                    <th className="w-16 px-4 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleSort('rank')}
                        className="inline-flex items-center gap-1 hover:text-[#0e6b35]"
                      >
                        <span>#</span>
                      </button>
                    </th>
                    <th className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('name')}
                        className="inline-flex items-center gap-1 hover:text-[#0e6b35]"
                      >
                        <span>{accountType === 'Individuals' ? 'User' : 'Organization'}</span>
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-65" strokeWidth={2.4} />
                      </button>
                    </th>
                    <th className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('level')}
                        className="inline-flex items-center gap-1 hover:text-[#0e6b35]"
                      >
                        <span>Level</span>
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-65" strokeWidth={2.4} />
                      </button>
                    </th>
                    <th className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleSort('co2')}
                        className="inline-flex items-center gap-1 hover:text-[#0e6b35]"
                      >
                        <span>Impact</span>
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-65" strokeWidth={2.4} />
                      </button>
                    </th>
                    <th className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('points')}
                        className="inline-flex items-center gap-1 hover:text-[#0e6b35]"
                      >
                        <span>EcoPoints</span>
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-65" strokeWidth={2.4} />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf4ef]">
                  {computedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-10 text-center text-[13.5px] font-medium text-[#557075]"
                      >
                        No rankings found for {location}. Try switching to Delhi NCR.
                      </td>
                    </tr>
                  ) : (
                    computedRows.map((row) => (
                      <motion.tr
                        key={row.id}
                        layout
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className={`transition-colors ${
                          row.isCurrentUser ? 'bg-[#dff8db]' : 'bg-white hover:bg-[#f6fcf8]'
                        }`}
                      >
                        <td className="px-3 py-2.5 text-center">
                          <RankCrown rank={row.computedRank} />
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            <ContributorAvatar id={row.id} ringClass="ring-white" />
                            <span
                              className={`text-[13.5px] text-[#0d2329] ${
                                row.isCurrentUser ? 'font-extrabold' : 'font-bold'
                              }`}
                            >
                              {row.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <LevelCell row={row} />
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3 text-[12.5px] font-semibold text-[#15342b]">
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                              <ImpactIcon icon={row.primaryImpactIcon} />
                              {row.primaryImpact}
                            </span>
                            <span className="text-[#c5d6cc]" aria-hidden="true">
                              |
                            </span>
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                              <Cloud
                                className="h-[18px] w-[18px] fill-[#ccfbf1] text-[#0d9488]"
                                strokeWidth={2.5}
                              />
                              {row.computedCo2.toLocaleString()} kg CO₂
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <span className="inline-block rounded-full bg-[#dcf8d8] px-3 py-1 text-[13px] font-extrabold text-[#0a5529]">
                            {row.computedPoints.toLocaleString()} EP
                          </span>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR (3 clean cards with bolder saturated icons) */}
        <div className="space-y-4 xl:col-span-4">
          {/* Card 1: Your Rank */}
          <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award
                  className="h-6 w-6 fill-[#86efac] text-[#14532d]"
                  strokeWidth={2.5}
                />
                <h2 className="text-[17px] font-extrabold text-[#0d2329]">Your Rank</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/quests')}
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0f3422] hover:text-[#15803d] hover:underline"
              >
                <span>View Profile</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
              </button>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl bg-[#f1fbf4] px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                <ContributorAvatar id="naman" size="md" ringClass="ring-white" />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[13.5px] font-extrabold text-[#0d2329]">
                    #4 Naman Kumar Singh
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-[#3f595e]">
                    Level 4 &ndash; EcoExplorer
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#d4f7d0] px-3 py-1 text-[13px] font-extrabold text-[#0a5529]">
                2,150 EP
              </span>
            </div>
          </section>

          {/* Card 2: Category Leaders */}
          <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown
                  className="h-6 w-6 fill-[#facc15] text-[#b45309]"
                  strokeWidth={2.4}
                />
                <h2 className="text-[17px] font-extrabold text-[#0d2329]">Category Leaders</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategory('Overall');
                  showToast('Showing overall leaderboard rankings across all categories.');
                }}
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0f3422] hover:text-[#15803d] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
              </button>
            </div>

            <ul className="mt-3 divide-y divide-[#f0f6f2]">
              {CATEGORY_LEADERS.map((cl) => (
                <li key={cl.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountType('Individuals');
                      setCategory(cl.category);
                    }}
                    className="grid w-full grid-cols-[114px_minmax(0,1fr)_64px] items-center gap-2 rounded-lg px-1 py-2 text-left transition-colors hover:bg-[#f4fbf6]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <CategoryIcon category={cl.category} className="h-5 w-5 shrink-0" />
                      <span className="truncate text-[12.5px] font-bold text-[#0d2329]">
                        {cl.label}
                      </span>
                    </div>

                    <div className="flex min-w-0 items-center gap-2">
                      <ContributorAvatar
                        id={CATEGORY_LEADER_IDS[cl.leader] ?? 'naman'}
                        size="sm"
                        ringClass="ring-white"
                      />
                      <span className="truncate text-[12px] font-semibold text-[#1f3b32]">
                        {cl.leader}
                      </span>
                    </div>

                    <span className="text-right text-[12.5px] font-extrabold tabular-nums text-[#0a5529]">
                      {cl.points.toLocaleString()} EP
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Card 3: This Week's Challenge */}
          <section className="rounded-[22px] border border-[#dcebe2] bg-gradient-to-br from-[#ffffff] via-[#f7fdf8] to-[#eaf9ed] p-4 shadow-eco-card sm:p-5">
            <div className="flex items-start justify-between gap-2.5">
              <div>
                <h2 className="flex items-center gap-1.5 text-[16.5px] font-extrabold text-[#0d2329]">
                  <Flame
                    className="h-6 w-6 fill-[#fb923c] text-[#c2410c]"
                    strokeWidth={2.3}
                  />
                  <span>{WEEKLY_CHALLENGE.title}</span>
                </h2>
                <p className="mt-1.5 text-[12.5px] font-medium leading-snug text-[#2d484d]">
                  {WEEKLY_CHALLENGE.description}
                </p>
              </div>
              <img
                src="/images/step-action.png"
                alt="Weekly tree planting challenge"
                className="h-14 w-14 shrink-0 object-contain"
              />
            </div>

            <div className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-full bg-[#d8f7d3] px-3 py-1.5 text-[12px] font-extrabold text-[#0b4720]">
              <Leaf className="h-4 w-4 fill-[#22c55e] text-[#14532d]" strokeWidth={2.4} />
              <span>
                Your Progress: {WEEKLY_CHALLENGE.treesProgress} Trees &bull; Rank #
                {WEEKLY_CHALLENGE.challengeRank} in Challenge
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[12px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#375156]">
                <Clock className="h-4 w-4 text-[#0d2329]" strokeWidth={2.4} />
                {WEEKLY_CHALLENGE.timeLeft}
              </span>
              <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0a5529]">
                <Trophy
                  className="h-[18px] w-[18px] fill-[#facc15] text-[#92400e]"
                  strokeWidth={2.3}
                />
                {WEEKLY_CHALLENGE.bonusText}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
