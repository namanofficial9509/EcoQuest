import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Cloud,
  Coins,
  Droplets,
  Flame,
  Globe,
  Heart,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Sprout,
  Target,
  Trees,
  Waves,
} from 'lucide-react';
import {
  CURRENT_USER,
  DASHBOARD_STATS,
  RECOMMENDED_OPPORTUNITIES,
  type DashboardOpportunity,
  type DashboardStat,
  type OpportunityCategory,
} from '../data/dashboardData';
import type { DashboardOutletContext } from './DashboardLayout';
import GamificationSidebarWidgets from './GamificationSidebarWidgets';
import CleanupSquadModal, { type CleanupRoleOption } from './CleanupSquadModal';
import WateringQuestModal from './WateringQuestModal';
import NeemInspectionModal from './NeemInspectionModal';

const FILTER_TABS: OpportunityCategory[] = ['All', 'Plantation', 'Maintenance', 'Verification'];

function StatIcon({ icon, className }: { icon: DashboardStat['icon']; className: string }) {
  if (icon === 'leaf') return <Leaf className={className} />;
  if (icon === 'tree') return <Trees className={className} />;
  if (icon === 'check') return <CheckCircle2 className={className} />;
  return <Cloud className={className} />;
}

function OpportunityBadgeIcon({ icon }: { icon: DashboardOpportunity['badgeIcon'] }) {
  const cls = 'h-3.5 w-3.5';
  if (icon === 'waves') return <Waves className={cls} />;
  if (icon === 'droplet') return <Droplets className={cls} />;
  if (icon === 'search') return <Search className={cls} />;
  return <Sprout className={cls} />;
}

export default function HomeDashboardPage() {
  const navigate = useNavigate();
  const { ecoPoints, showToast } = useOutletContext<DashboardOutletContext>();

  const [activeFilter, setActiveFilter] = useState<OpportunityCategory>('All');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [cleanupModalOpen, setCleanupModalOpen] = useState(false);
  const [joinedCleanup, setJoinedCleanup] = useState(false);
  const [waterModalOpen, setWaterModalOpen] = useState(false);
  const [neemModalOpen, setNeemModalOpen] = useState(false);

  const treesDone = 3;
  const treesTotal = 5;
  const questPercent = Math.round((treesDone / treesTotal) * 100);

  const visibleOpportunities = (
    activeFilter === 'All'
      ? RECOMMENDED_OPPORTUNITIES
      : RECOMMENDED_OPPORTUNITIES.filter((o) => o.category === activeFilter)
  ).slice(0, 3);

  const toggleSave = (id: string, title: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed "${title}" from saved.` : `Saved "${title}" to your list.`);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleUpdateProgress = () => {
    navigate('/app/projects/manage/plantation');
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* MAIN LEFT COLUMN */}
      <div className="space-y-5 xl:col-span-8">
        {/* Sunlit Welcome Banner + 4 KPI Stat Cards */}
        <section className="relative overflow-hidden rounded-[24px] border border-[#dcebe2] bg-gradient-to-r from-[#eef8f1] via-[#e6f5ec] to-[#ccead9] p-5 shadow-eco-card sm:p-6">
          <img
            src="/images/green-movement-bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(244, 252, 247, 0.97) 0%, rgba(236, 250, 242, 0.88) 48%, rgba(216, 241, 226, 0.25) 100%)',
            }}
          />

          <div className="relative z-10">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#2a5241]">
              Welcome Back,
            </p>
            <h1 className="mt-0.5 text-[30px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[36px]">
              Hello, {CURRENT_USER.firstName}!
            </h1>
            <p className="mt-0.5 text-[14.5px] font-medium text-[#214537]">
              Take real actions for a cleaner, greener city.
            </p>

            {/* 4 KPI Stat Cards */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {DASHBOARD_STATS.map((stat) => {
                const displayVal =
                  stat.id === 'ecopoints' ? ecoPoints.toLocaleString() : stat.value;
                return (
                  <div
                    key={stat.id}
                    className={`flex items-center gap-3 rounded-2xl border border-white/90 border-b-[3px] ${stat.accentClass} bg-white/95 px-3.5 py-3 shadow-[0_8px_20px_-10px_rgba(8,76,46,0.16)] backdrop-blur-sm transition-transform duration-200 hover:-translate-y-0.5`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${stat.iconBgClass} ${stat.iconColorClass}`}
                    >
                      <StatIcon icon={stat.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[18px] font-extrabold leading-none text-[#0d2329] sm:text-[20px]">
                        {displayVal}
                      </p>
                      <p className="mt-1 truncate text-[11px] font-medium text-[#4a656a]">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Current Quest Card */}
        <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[#15803d]" strokeWidth={2.3} />
              <h2 className="text-[17px] font-extrabold text-[#0d2329]">Current Quest</h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#fde4b8] bg-[#fff5e2] px-3 py-1 text-[11.5px] font-bold text-[#9a4a06]">
              <Flame className="h-3.5 w-3.5 fill-[#f97316] text-[#ea580c]" />
              <span>2x Weekend XP</span>
            </span>
          </div>

          <div className="mt-3.5 flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src="/images/opp-tree-plantation.jpg"
              alt="Plant 5 Trees in Your Local Area"
              className="h-[104px] w-full shrink-0 rounded-2xl object-cover sm:w-[190px]"
            />

            <div className="min-w-0 flex-1">
              <h3 className="text-[17px] font-bold text-[#0d2329]">
                Plant 5 Trees in Your Local Area
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-medium text-[#4d676c]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#1e7840]" />
                  Green Park Community
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#526c70]" />
                  Due in 3 days
                </span>
              </div>

              <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-3">
                  <div className="flex max-w-[200px] flex-1 items-center gap-1">
                    {Array.from({ length: treesTotal }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
                          i < treesDone ? 'bg-[#199e32]' : 'bg-[#dce7e0]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="whitespace-nowrap text-[12.5px] font-bold text-[#14532d]">
                    {treesDone}/{treesTotal} Trees &bull; {questPercent}%
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleUpdateProgress}
                  className="group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#178a35] to-[#0f6425] px-5 text-[13px] font-bold text-white shadow-[0_8px_18px_-6px_rgba(22,128,60,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
                >
                  <span>Update Progress</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Recommended Opportunities */}
        <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Leaf className="h-5 w-5 fill-[#2da426] text-[#2da426]" />
              <h2 className="text-[17px] font-extrabold text-[#0d2329]">
                Recommended Opportunities
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                      active
                        ? 'bg-[#0e6b35] text-white shadow-sm'
                        : 'border border-[#dce8e1] bg-[#f7fbf9] text-[#3c565b] hover:border-[#9ed6b0] hover:bg-[#edf9f1]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}

              <Link
                to="/app/explore"
                className="ml-1 inline-flex items-center gap-1 text-[12.5px] font-bold text-[#0e6b35] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {visibleOpportunities.map((item) => {
              const saved = savedIds.includes(item.id);
              const isYamuna = item.id === 'yamuna-cleanup';
              const isWatering = item.id === 'water-8-trees';
              const isNeem = item.id === 'inspect-neem';
              return (
                <article
                  key={item.id}
                  onClick={() => {
                    if (isYamuna) setCleanupModalOpen(true);
                    if (isWatering) setWaterModalOpen(true);
                    if (isNeem) setNeemModalOpen(true);
                  }}
                  className={`group overflow-hidden rounded-2xl border border-[#e2eee6] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-eco-hover ${
                    isYamuna || isWatering || isNeem ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="relative h-[108px] w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#0d3b26] shadow-sm backdrop-blur-sm">
                      <OpportunityBadgeIcon icon={item.badgeIcon} />
                      <span>{item.badgeLabel}</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave(item.id, item.title);
                      }}
                      aria-label={saved ? 'Remove bookmark' : 'Save opportunity'}
                      className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-colors hover:bg-black/40"
                    >
                      <Heart
                        className={`h-4 w-4 ${saved ? 'fill-[#ef4444] text-[#ef4444]' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="p-3">
                    <h3 className="truncate text-[14px] font-bold text-[#0d2329]">{item.title}</h3>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] font-medium text-[#526c70]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#307c4b]" />
                      <span className="truncate">{item.location}</span>
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#fef3c7] to-[#fde68a] px-2.5 py-1 text-[12px] font-extrabold text-[#163322]">
                        <Coins className="h-3.5 w-3.5 fill-[#eab308] text-[#a16207]" />+{item.points} EP
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isYamuna) {
                            setCleanupModalOpen(true);
                          } else if (isWatering) {
                            setWaterModalOpen(true);
                          } else if (isNeem) {
                            setNeemModalOpen(true);
                          } else {
                            showToast(`Joined "${item.title}" preview (+${item.points} EP on completion).`);
                          }
                        }}
                        aria-label={`View ${item.title}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#cce6d4] text-[#15803d] transition-colors hover:bg-[#15803d] hover:text-white"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Prominent Enter Your Virtual World Card */}
        <Link
          to="/app/eco-world"
          className="group relative flex flex-col justify-between gap-3 overflow-hidden rounded-[22px] border border-[#0f6c30]/20 bg-gradient-to-r from-[#0b5a32] via-[#0e6f3b] to-[#138246] p-4 text-white shadow-[0_14px_30px_-14px_rgba(8,76,46,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(8,76,46,0.55)] sm:flex-row sm:items-center sm:px-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#7ef053]/20 blur-[32px]"
          />
          <div className="relative z-10 flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
              <Globe className="h-6 w-6 text-[#ccf7a8]" strokeWidth={2.2} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#ccf7a8]">
                Interactive 3D World
              </p>
              <h2 className="text-[17px] font-extrabold leading-tight">My EcoWorld</h2>
              <p className="mt-0.5 text-[12px] text-emerald-100/85">
                Explore your verified trees, restored river segments, recycling hub &amp; pavilion in 3D.
              </p>
            </div>
          </div>
          <span className="relative z-10 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#ccf7a8] px-5 text-[13px] font-extrabold text-[#093b1d] shadow-sm transition-transform group-hover:scale-[1.03]">
            <span>Enter Your Virtual World</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        {/* Bottom Dual Status Action Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            to="/app/quests"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-[#fae19c] bg-gradient-to-r from-[#fffdf4] to-[#fff6dc] px-4 py-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fef0be] text-[#d97706]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-[#0d2329]">Pending Verification (2)</h3>
                <p className="text-[12px] text-[#556d72]">
                  Your recent actions are awaiting inspection.
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#4a6469] transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            to="/app/explore"
            className="group flex items-center justify-between gap-3 rounded-2xl border border-[#fbd1d1] bg-gradient-to-r from-[#fff8f8] to-[#ffecec] px-4 py-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fee2e2] text-[#dc2626]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-[#0d2329]">
                  Needs Urgent Care{' '}
                  <span className="text-[#dc2626]">(Contributor Quests)</span>
                </h3>
                <p className="text-[12px] text-[#556d72]">
                  Help maintain existing plantations in your area.
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#4a6469] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* REUSED Right-Side Gamification Widgets */}
      <div className="xl:col-span-4">
        <GamificationSidebarWidgets />
      </div>

      {/* Shared Yamuna Lake Cleanup Squad Modal */}
      <CleanupSquadModal
        open={cleanupModalOpen}
        onClose={() => setCleanupModalOpen(false)}
        hasJoined={joinedCleanup}
        onJoinSquad={(role: CleanupRoleOption) => {
          setJoinedCleanup(true);
          showToast(`Joined Yamuna Lake Cleanup as ${role.title} (+${role.points} EP upon verification).`);
        }}
        onCheckInComplete={(role: CleanupRoleOption) => {
          setJoinedCleanup(true);
          showToast(`Live check-in recorded (demo) for ${role.title} at Ghat Gate 2!`);
        }}
      />

      {/* Shared Water 8 Saplings Contribution Modal */}
      <WateringQuestModal
        open={waterModalOpen}
        onClose={() => setWaterModalOpen(false)}
        onSubmitted={({ saplings, eligiblePoints }) => {
          showToast(
            `Logged ${saplings} saplings watered — +${eligiblePoints} EP pending verification!`
          );
        }}
      />

      {/* Shared Neem Tree Field Inspection Modal */}
      <NeemInspectionModal
        open={neemModalOpen}
        onClose={() => setNeemModalOpen(false)}
        onSubmitted={() => {
          showToast('Neem tree inspection submitted — +15 EP pending verification!');
        }}
      />
    </div>
  );
}
