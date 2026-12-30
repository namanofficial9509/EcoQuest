import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Coins,
  Crown,
  FileBadge2,
  Gift,
  History,
  LayoutGrid,
  Leaf,
  Lock,
  ShieldCheck,
  Shirt,
  Sparkles,
  Sprout,
  Star,
  Ticket,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { CURRENT_USER } from '../data/dashboardData';
import {
  INITIAL_REDEMPTIONS,
  REWARDS_CATALOG,
  REWARD_BADGES,
  REWARD_CATEGORIES,
  REWARD_SORT_OPTIONS,
  type RedemptionRecord,
  type RewardBadge,
  type RewardCategory,
  type RewardItem,
  type RewardSortOption,
} from '../data/rewardsData';
import type { DashboardOutletContext } from './DashboardLayout';
import RewardArtwork from './RewardArtwork';

function CategoryPillIcon({
  category,
  active,
}: {
  category: RewardCategory;
  active: boolean;
}) {
  const cls = 'h-[18px] w-[18px] shrink-0';
  if (category === 'All Rewards')
    return (
      <LayoutGrid
        className={`${cls} ${active ? 'text-[#bef264]' : 'text-[#15803d]'}`}
        strokeWidth={2.4}
      />
    );
  if (category === 'Vouchers')
    return (
      <Ticket
        className={`${cls} ${active ? 'fill-[#fde047] text-[#fef08a]' : 'fill-[#fef08a] text-[#b45309]'}`}
        strokeWidth={2.3}
      />
    );
  if (category === 'Eco Gear')
    return (
      <Shirt
        className={`${cls} ${active ? 'fill-[#86efac] text-[#dcfce7]' : 'fill-[#bbf7d0] text-[#14532d]'}`}
        strokeWidth={2.3}
      />
    );
  if (category === 'Certificates')
    return (
      <FileBadge2
        className={`${cls} ${active ? 'text-[#bae6fd]' : 'fill-[#dbeafe] text-[#1d4ed8]'}`}
        strokeWidth={2.3}
      />
    );
  if (category === 'Badges')
    return (
      <Award
        className={`${cls} ${active ? 'fill-[#d8b4fe] text-[#f3e8ff]' : 'fill-[#e9d5ff] text-[#7e22ce]'}`}
        strokeWidth={2.4}
      />
    );
  return (
    <Sparkles
      className={`${cls} ${active ? 'fill-[#fef08a] text-[#fde047]' : 'fill-[#fde68a] text-[#ca8a04]'}`}
      strokeWidth={2.3}
    />
  );
}

function BadgeGlyph({ icon }: { icon: RewardBadge['icon'] }) {
  const cls = 'h-6 w-6 text-white drop-shadow-sm';
  if (icon === 'leaf') return <Leaf className={`${cls} fill-white/85`} strokeWidth={2.2} />;
  if (icon === 'gift') return <Gift className={cls} strokeWidth={2.2} />;
  if (icon === 'star') return <Star className={`${cls} fill-[#fef9c3]`} strokeWidth={2.1} />;
  return <Crown className={`${cls} fill-[#fef9c3]`} strokeWidth={2.1} />;
}

/**
 * EcoQuest Gamified Rewards Page (/app/rewards):
 * - Reuses DashboardLayout (dark-green sidebar, header, wallet, streak, notifications, profile).
 * - Bold colorful gamified design matching the reference screenshot.
 * - Live redeeming deducts wallet EP, updates Recent Redemptions, and unlocks Reward Badges!
 */
export default function RewardsPage() {
  const { ecoPoints, addEcoPoints, showToast } = useOutletContext<DashboardOutletContext>();

  const [category, setCategory] = useState<RewardCategory>('All Rewards');
  const [sortBy, setSortBy] = useState<RewardSortOption>('Popular');
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>(INITIAL_REDEMPTIONS);
  const [confirmItem, setConfirmItem] = useState<RewardItem | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<RewardBadge | null>(null);

  const lifetimeEarned = 2400;
  const xpPct = Math.round((CURRENT_USER.xp / CURRENT_USER.xpMax) * 100);
  const redeemedCount = redemptions.length;

  const filteredRewards = useMemo(() => {
    let list =
      category === 'All Rewards'
        ? REWARDS_CATALOG.slice()
        : REWARDS_CATALOG.filter((r) => r.category === category);

    if (sortBy === 'Popular') list.sort((a, b) => b.popularity - a.popularity);
    if (sortBy === 'Lowest EP') list.sort((a, b) => a.cost - b.cost);
    if (sortBy === 'Highest EP') list.sort((a, b) => b.cost - a.cost);
    if (sortBy === 'Name') list.sort((a, b) => a.title.localeCompare(b.title));

    return list;
  }, [category, sortBy]);

  const handleConfirmRedeem = () => {
    if (!confirmItem) return;
    if (ecoPoints < confirmItem.cost) {
      showToast(`Need ${confirmItem.cost - ecoPoints} more EP to redeem "${confirmItem.title}".`);
      setConfirmItem(null);
      return;
    }

    addEcoPoints(-confirmItem.cost);
    setRedemptions((prev) => [
      {
        id: `red-${Date.now()}`,
        title: confirmItem.title,
        date: 'Just now',
        cost: confirmItem.cost,
        icon:
          confirmItem.category === 'Certificates'
            ? 'cert'
            : confirmItem.category === 'Eco Gear'
            ? 'gift'
            : confirmItem.category === 'Digital Rewards'
            ? 'zap'
            : 'plant',
      },
      ...prev,
    ]);
    showToast(`Redeemed "${confirmItem.title}" for ${confirmItem.cost.toLocaleString()} EP!`);
    setConfirmItem(null);
  };

  return (
    <div className="space-y-4">
      {/* Scenic Forest Banner with Bold Colorful Rewards Heading */}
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
              'linear-gradient(90deg, rgba(245, 252, 248, 0.96) 0%, rgba(238, 250, 243, 0.88) 44%, rgba(220, 245, 232, 0.35) 72%, rgba(210, 240, 224, 0.08) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[560px] border-l-4 border-[#16a34a] pl-4">
          <h1 className="flex items-center gap-2.5 text-[30px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[36px]">
            <span>Rewards</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#fde047] via-[#f59e0b] to-[#ea580c] text-white shadow-[0_6px_14px_-4px_rgba(234,88,12,0.5)]">
              <Gift className="h-6 w-6 fill-[#fef9c3]/40" strokeWidth={2.3} />
            </span>
          </h1>
          <p className="mt-1 text-[14px] font-semibold leading-relaxed text-[#214537] sm:text-[15px]">
            Redeem your EcoPoints, unlock achievements and earn exclusive rewards for your
            environmental impact.
          </p>
        </div>
      </section>

      {/* Main Content + Right Sidebar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Prominent Horizontal Level Progress Card */}
          <section className="relative overflow-hidden rounded-[24px] border border-[#bde6c9] bg-gradient-to-r from-[#f0fdf4] via-[#ffffff] to-[#ecfdf5] p-4 shadow-[0_14px_30px_-14px_rgba(22,128,60,0.22)] sm:p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#4ade80]/20 blur-[36px]"
            />
            <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Left emblem + XP bar */}
              <div className="flex flex-1 items-center gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4ade80] via-[#16a34a] to-[#065f46] shadow-[0_10px_22px_-6px_rgba(22,163,74,0.55)] ring-4 ring-[#fde047]">
                  <ShieldCheck className="h-9 w-9 fill-[#bbf7d0]/40 text-[#fef9c3]" strokeWidth={2.2} />
                  <span className="absolute -bottom-1 rounded-full bg-[#facc15] px-1.5 py-0.5 text-[9.5px] font-black text-[#451a03] shadow">
                    LV.{CURRENT_USER.level}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-[19px] font-extrabold text-[#0b3320]">
                      Level {CURRENT_USER.level} &ndash; {CURRENT_USER.title}
                    </h2>
                    <span className="text-[15px] font-black text-[#15803d]">{xpPct}%</span>
                  </div>
                  <p className="text-[13px] font-bold text-[#3f595e]">
                    {CURRENT_USER.xp.toLocaleString()} / {CURRENT_USER.xpMax.toLocaleString()} XP
                  </p>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#d8ede0] p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${xpPct}%` }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#16a34a] via-[#4ade80] to-[#a3e635] shadow-[0_0_12px_rgba(74,222,128,0.65)]"
                    />
                  </div>
                </div>
              </div>

              <div className="hidden h-14 w-px bg-[#d6eadc] lg:block" aria-hidden="true" />

              {/* Right Next Level preview */}
              <div className="shrink-0">
                <p className="text-[13px] font-extrabold text-[#0d2329]">
                  Next Level: <span className="text-[#0e6b35]">Level 5 &ndash; Green Leader</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] font-bold">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[#92400e]">
                    <Gift className="h-3.5 w-3.5 text-[#d97706]" />
                    +500 XP
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-2.5 py-1 text-[#1e40af]">
                    <Star className="h-3.5 w-3.5 fill-[#facc15] text-[#ca8a04]" />
                    New Rewards
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-1 text-[#14532d]">
                    <Leaf className="h-3.5 w-3.5 fill-[#22c55e] text-[#15803d]" />
                    Exclusive Badge
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Bold Category Pills */}
          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5">
            {REWARD_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                    active
                      ? 'bg-[#0f6c30] text-white shadow-[0_8px_18px_-8px_rgba(15,108,48,0.55)]'
                      : 'border border-[#dcebe2] bg-white text-[#143628] hover:border-[#86d49e] hover:bg-[#effaf2]'
                  }`}
                >
                  <CategoryPillIcon category={cat} active={active} />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Redeem Rewards Header + Sort + 8-Card Grid */}
          <section className="rounded-[24px] border border-[#dcebe2] bg-white/95 p-4 shadow-eco-card sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#22c55e] to-[#0e6b35] text-white shadow-sm">
                  <Gift className="h-5 w-5" strokeWidth={2.4} />
                </span>
                <h2 className="text-[19px] font-extrabold text-[#0d2329]">Redeem Rewards</h2>
              </div>

              <div className="relative">
                <select
                  aria-label="Sort rewards"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as RewardSortOption)}
                  className="h-9 appearance-none rounded-full border border-[#d6e7dd] bg-[#f7fbf9] pl-3.5 pr-8 text-[12.5px] font-bold text-[#0d2329] focus:border-[#16803c] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                >
                  {REWARD_SORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      Sort: {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0d2329]" strokeWidth={2.5} />
              </div>
            </div>

            <motion.div
              key={`${category}-${sortBy}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {filteredRewards.length === 0 ? (
                <div className="col-span-full rounded-2xl border border-[#e3efe7] bg-[#f8fcfa] p-8 text-center">
                  <p className="text-[14px] font-bold text-[#0d2329]">
                    No rewards in &ldquo;{category}&rdquo; yet — check back soon!
                  </p>
                  <button
                    type="button"
                    onClick={() => setCategory('All Rewards')}
                    className="mt-3 rounded-full bg-[#0f6c30] px-4 py-1.5 text-[12.5px] font-bold text-white"
                  >
                    Show All Rewards
                  </button>
                </div>
              ) : (
                filteredRewards.map((item) => {
                  const canAfford = ecoPoints >= item.cost;
                  const shortBy = item.cost - ecoPoints;

                  return (
                    <article
                      key={item.id}
                      className="group flex flex-col overflow-hidden rounded-[20px] border border-[#d6e9dc] bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_32px_-14px_rgba(16,128,60,0.28)]"
                    >
                      {/* Large Artwork Area */}
                      <div className="h-[118px] w-full overflow-hidden bg-[#eef8f2]">
                        <RewardArtwork item={item} />
                      </div>

                      {/* Card Details */}
                      <div className="flex flex-1 flex-col p-3">
                        <h3 className="min-h-[36px] text-[13.5px] font-extrabold leading-snug text-[#0d2329]">
                          {item.title}
                        </h3>

                        {/* Prominent Golden Coin EP Cost */}
                        <div className="mt-2 mb-3">
                          <span className="eco-coin-pill inline-flex items-center gap-1.5 rounded-full border border-[#facc15] bg-gradient-to-r from-[#fffbeb] via-[#fef08a] to-[#fde047] px-2.5 py-0.5 text-[12px] font-extrabold text-[#422006] shadow-sm">
                            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gradient-to-br from-[#facc15] to-[#ca8a04]">
                              <Coins className="h-2.5 w-2.5 text-[#422006]" strokeWidth={2.8} />
                            </span>
                            <span className="tabular-nums">{item.cost.toLocaleString()} EP</span>
                          </span>
                        </div>

                        {/* Redeem CTA / Disabled Shortfall Pill */}
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => setConfirmItem(item)}
                          className={`group/btn mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-[12.5px] font-extrabold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                            canAfford
                              ? 'border-[1.5px] border-[#15803d] bg-white text-[#0c4a24] hover:bg-gradient-to-r hover:from-[#15803d] hover:to-[#0f6425] hover:text-white hover:shadow-[0_8px_18px_-6px_rgba(22,128,60,0.45)]'
                              : 'cursor-not-allowed border border-[#cbd5e1] bg-[#eef2f5] text-[#52606d]'
                          }`}
                        >
                          {canAfford ? (
                            <>
                              <span>Redeem</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" strokeWidth={2.6} />
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5 text-[#64748b]" strokeWidth={2.5} />
                              <span>Need {shortBy.toLocaleString()} more EP</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </motion.div>
          </section>
        </div>

        {/* Right Sidebar (3 Bold Gamified Cards) */}
        <div className="space-y-4 xl:col-span-4">
          {/* Card 1: Your EcoPoints Wallet */}
          <section className="relative overflow-hidden rounded-[22px] border border-[#a7e6b7] bg-gradient-to-br from-[#ffffff] via-[#f0fdf4] to-[#dcfce7] p-5 shadow-[0_14px_30px_-14px_rgba(22,163,74,0.28)]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#22c55e] to-[#0f6c30] text-white shadow-sm">
                <Wallet className="h-5 w-5" strokeWidth={2.4} />
              </span>
              <h2 className="text-[17px] font-extrabold text-[#0d2329]">Your EcoPoints Wallet</h2>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-baseline gap-1.5 text-[24px] font-black leading-none text-[#0a5529]">
                  <span className="tabular-nums">{ecoPoints.toLocaleString()} EP</span>
                  <span className="text-[13px] font-bold text-[#15803d]">Available</span>
                </p>
                <p className="mt-1.5 text-[12.5px] font-semibold text-[#3f595e]">
                  {lifetimeEarned.toLocaleString()} EP Lifetime Earned
                </p>
              </div>

              <Link
                to="/app/explore"
                className="inline-flex h-9 items-center gap-1 rounded-full bg-gradient-to-b from-[#168436] to-[#0e6325] px-4 text-[12px] font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:brightness-105"
              >
                <span>Earning Options</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.6} />
              </Link>
            </div>
          </section>

          {/* Card 2: Recent Redemptions */}
          <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e0f2fe] text-[#0284c7]">
                  <History className="h-4.5 w-4.5" strokeWidth={2.5} />
                </span>
                <h2 className="text-[16.5px] font-extrabold text-[#0d2329]">Recent Redemptions</h2>
              </div>
              <Link
                to="/app/quests"
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0e6b35] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
              </Link>
            </div>

            <ul className="mt-3.5 divide-y divide-[#f0f6f2]">
              {redemptions.slice(0, 4).map((rec) => (
                <li key={rec.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        rec.icon === 'cert'
                          ? 'bg-[#fef3c7] text-[#ca8a04]'
                          : rec.icon === 'gift'
                          ? 'bg-[#f3e8ff] text-[#7e22ce]'
                          : rec.icon === 'zap'
                          ? 'bg-[#dbeafe] text-[#1d4ed8]'
                          : 'bg-[#dcfce7] text-[#15803d]'
                      }`}
                    >
                      {rec.icon === 'cert' ? (
                        <FileBadge2 className="h-5 w-5" />
                      ) : rec.icon === 'gift' ? (
                        <Gift className="h-5 w-5" />
                      ) : rec.icon === 'zap' ? (
                        <Zap className="h-5 w-5" />
                      ) : (
                        <Sprout className="h-5 w-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-[#0d2329]">{rec.title}</p>
                      <p className="text-[11px] font-medium text-[#526c70]">{rec.date}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-[12px] font-extrabold text-[#dc2626] tabular-nums">
                    -{rec.cost} EP
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Card 3: Bold Dimensional Reward Badges */}
          <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#dcfce7] text-[#15803d]">
                  <Award className="h-5 w-5" strokeWidth={2.4} />
                </span>
                <h2 className="text-[16.5px] font-extrabold text-[#0d2329]">Reward Badges</h2>
              </div>
              <Link
                to="/app/leaderboard"
                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0e6b35] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {REWARD_BADGES.map((badge) => {
                const unlocked = redeemedCount >= badge.requiredCount;
                const active = selectedBadge?.id === badge.id;
                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => setSelectedBadge(active ? null : badge)}
                    className="group flex flex-col items-center focus:outline-none"
                  >
                    <div
                      className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${badge.gradient} shadow-[0_8px_16px_-6px_rgba(8,76,46,0.35)] ring-[3px] ${badge.ring} transition-transform duration-200 group-hover:scale-110 ${
                        active ? 'scale-110' : ''
                      } ${unlocked ? '' : 'opacity-80 saturate-75'}`}
                    >
                      <BadgeGlyph icon={badge.icon} />
                      {unlocked && (
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#16a34a] text-white ring-2 ring-white">
                          <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-[11px] font-extrabold leading-tight text-[#0d2329]">
                      {badge.title}
                    </p>
                    <p className="text-[9.5px] font-semibold leading-tight text-[#526c70]">
                      {badge.requirement}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedBadge && (
              <div className="mt-3.5 rounded-xl border border-[#cdebd5] bg-[#f2fbf5] px-3 py-2 text-[12px] text-[#1f4236]">
                <span className="font-extrabold">{selectedBadge.title}</span>{' '}
                {selectedBadge.requirement} &mdash;{' '}
                {redeemedCount >= selectedBadge.requiredCount
                  ? 'Unlocked! Keep redeeming eco rewards.'
                  : `Redeem ${selectedBadge.requiredCount - redeemedCount} more reward(s) to unlock.`}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Interactive Redeem Confirmation Modal */}
      <AnimatePresence>
        {confirmItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmItem(null)}
              className="fixed inset-0 bg-[#062415]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="redeem-modal-title"
              className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-[26px] border border-white bg-white shadow-2xl"
            >
              <div className="relative h-36 w-full overflow-hidden">
                <RewardArtwork item={confirmItem} />
                <button
                  type="button"
                  onClick={() => setConfirmItem(null)}
                  aria-label="Close modal"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <span className="rounded-full bg-[#e6f7ea] px-2.5 py-0.5 text-[11px] font-bold text-[#14532d]">
                  {confirmItem.category}
                </span>
                <h3
                  id="redeem-modal-title"
                  className="mt-2 text-[20px] font-extrabold text-[#0d2329]"
                >
                  {confirmItem.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a656a]">
                  {confirmItem.description}
                </p>

                <div className="mt-4 space-y-2 rounded-2xl border border-[#dcebe2] bg-[#f4fbf6] p-3.5 text-[13px]">
                  <div className="flex justify-between">
                    <span className="font-medium text-[#4a656a]">Current Balance</span>
                    <span className="font-extrabold text-[#0d2329]">
                      {ecoPoints.toLocaleString()} EP
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-[#4a656a]">Reward Cost</span>
                    <span className="font-extrabold text-[#dc2626]">
                      -{confirmItem.cost.toLocaleString()} EP
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#d8eae0] pt-2">
                    <span className="font-bold text-[#0d2329]">Balance After</span>
                    <span className="font-black text-[#0e6b35]">
                      {(ecoPoints - confirmItem.cost).toLocaleString()} EP
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmItem(null)}
                    className="h-11 flex-1 rounded-full border border-[#d6e4dc] bg-white text-[13.5px] font-bold text-[#355156] hover:bg-[#f5faf7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmRedeem}
                    className="h-11 flex-1 rounded-full bg-gradient-to-b from-[#168436] to-[#0d5e24] text-[13.5px] font-extrabold text-white shadow-eco-btn hover:brightness-105"
                  >
                    Confirm Redeem
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
