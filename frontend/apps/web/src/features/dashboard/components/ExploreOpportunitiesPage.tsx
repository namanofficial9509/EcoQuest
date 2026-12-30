import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Check,
  ChevronDown,
  Coins,
  Droplets,
  Heart,
  LayoutGrid,
  Leaf,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Search,
  Sprout,
  Waves,
  X,
} from 'lucide-react';
import {
  EXPLORE_CATEGORIES,
  EXPLORE_LOCATIONS,
  EXPLORE_OPPORTUNITIES_DATA,
  EXPLORE_SORT_OPTIONS,
  type ExploreCategory,
  type ExploreOpportunity,
  type ExploreSortOption,
} from '../data/exploreData';
import type { DashboardOutletContext } from './DashboardLayout';
import GamificationSidebarWidgets from './GamificationSidebarWidgets';
import CleanupSquadModal, { type CleanupRoleOption } from './CleanupSquadModal';
import WateringQuestModal from './WateringQuestModal';
import NeemInspectionModal from './NeemInspectionModal';

function CategoryIcon({ category, className = 'h-4 w-4' }: { category: ExploreCategory; className?: string }) {
  if (category === 'All Opportunities') return <LayoutGrid className={className} />;
  if (category === 'Plantation') return <Sprout className={className} />;
  if (category === 'Cleanup') return <Waves className={className} />;
  if (category === 'Maintenance') return <Droplets className={className} />;
  if (category === 'Inspection') return <Search className={className} />;
  return <Megaphone className={className} />;
}

const AVATAR_COLORS = ['bg-[#16a34a]', 'bg-[#0284c7]', 'bg-[#f59e0b]'];

/** Interactive Delhi NCR mock map view with clickable opportunity markers. */
function ExploreMapView({
  items,
  joinedIds,
  onJoin,
}: {
  items: ExploreOpportunity[];
  joinedIds: string[];
  onJoin: (item: ExploreOpportunity) => void;
}) {
  const [selected, setSelected] = useState<ExploreOpportunity | null>(items[0] ?? null);

  return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-3xl border border-[#cce4d5] bg-gradient-to-br from-[#dff3e7] via-[#eaf7f0] to-[#d6eef4] shadow-inner sm:h-[490px]">
      {/* Stylized topographic grid, river & parks */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="ecoGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#9fd1b5" strokeWidth="0.6" opacity="0.45" />
          </pattern>
        </defs>
        <rect width="800" height="500" fill="url(#ecoGrid)" />
        {/* Yamuna-inspired river curve */}
        <path
          d="M 520 -10 C 495 110, 565 180, 535 280 C 505 375, 585 440, 560 520"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="28"
          opacity="0.7"
        />
        <path
          d="M 520 -10 C 495 110, 565 180, 535 280 C 505 375, 585 440, 560 520"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="8"
          opacity="0.8"
        />
        {/* Green reserve blobs */}
        <ellipse cx="350" cy="340" rx="115" ry="62" fill="#bbf0c9" opacity="0.65" />
        <ellipse cx="215" cy="195" rx="75" ry="48" fill="#c7f2d3" opacity="0.6" />
        <ellipse cx="645" cy="240" rx="85" ry="52" fill="#bbf0c9" opacity="0.55" />
        {/* Ring road curves */}
        <path d="M 40 310 Q 320 210 760 290" fill="none" stroke="#ffffff" strokeWidth="5" opacity="0.75" />
        <path d="M 290 20 Q 380 260 330 485" fill="none" stroke="#ffffff" strokeWidth="5" opacity="0.75" />
      </svg>

      {/* Top label pill */}
      <div className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/85 px-3 py-1 text-[12px] font-bold text-[#0c3e24] shadow-sm backdrop-blur-md">
        <MapPin className="h-3.5 w-3.5 text-[#16a34a]" />
        <span>Delhi NCR &middot; {items.length} opportunities</span>
      </div>

      {/* Interactive markers */}
      {items.map((item) => {
        const active = selected?.id === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            style={{ left: `${item.mapPos.x}%`, top: `${item.mapPos.y}%` }}
            className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border-2 border-white px-2.5 py-1 text-[11px] font-extrabold shadow-lg transition-all duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c] ${
              active
                ? 'z-30 scale-110 bg-[#0b5c2e] text-white'
                : 'bg-white text-[#0d3b26] hover:bg-[#e5f8ea]'
            }`}
          >
            <CategoryIcon category={item.category} className="h-3.5 w-3.5 shrink-0" />
            <span>+{item.points} EP</span>
          </button>
        );
      })}

      {/* Floating selected opportunity preview card */}
      {selected && (
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-4 left-4 right-4 z-30 flex flex-col gap-3 rounded-2xl border border-white/95 bg-white/95 p-3 shadow-eco-hover backdrop-blur-md sm:left-auto sm:right-4 sm:w-[340px] sm:flex-row sm:items-center"
        >
          <img
            src={selected.image}
            alt={selected.alt}
            className="h-20 w-full shrink-0 rounded-xl object-cover sm:w-24"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-[13.5px] font-bold text-[#0d2329]">{selected.title}</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close map preview"
                className="text-[#5e777c] hover:text-[#0d2329]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#526c70]">
              <MapPin className="h-3 w-3 text-[#1e7840]" />
              {selected.location} &bull; {selected.distanceKm} km
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-extrabold text-[#163322]">
                <Coins className="h-3 w-3 text-[#ca8a04]" />+{selected.points} EP
              </span>
              <button
                type="button"
                onClick={() => onJoin(selected)}
                className="inline-flex items-center gap-1 rounded-full bg-[#0e6b35] px-3 py-1 text-[11.5px] font-bold text-white hover:bg-[#084c2e]"
              >
                <span>{joinedIds.includes(selected.id) ? 'Joined' : selected.ctaLabel}</span>
                {joinedIds.includes(selected.id) ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <ArrowRight className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

/**
 * EcoQuest Explore Opportunities Page (/app/explore):
 * - Reuses DashboardLayout (sidebar/header/search/notifications/streak/EP/profile).
 * - Reuses GamificationSidebarWidgets (Level 4, Leaderboard, Achievements).
 * - Interactive category filters, location selector, sorting, favorites & Map View toggle.
 */
export default function ExploreOpportunitiesPage() {
  const { showToast } = useOutletContext<DashboardOutletContext>();

  const [category, setCategory] = useState<ExploreCategory>('All Opportunities');
  const [location, setLocation] = useState<string>('Delhi NCR');
  const [sortBy, setSortBy] = useState<ExploreSortOption>('Nearest');
  const [mapView, setMapView] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);
  const [cleanupModalOpen, setCleanupModalOpen] = useState(false);
  const [waterModalOpen, setWaterModalOpen] = useState(false);
  const [neemModalOpen, setNeemModalOpen] = useState(false);

  const filteredItems = useMemo(() => {
    let list = EXPLORE_OPPORTUNITIES_DATA.slice();

    if (category !== 'All Opportunities') {
      list = list.filter((item) => item.category === category);
    }
    if (location !== 'Delhi NCR') {
      list = list.filter((item) => item.zone === location);
    }

    if (sortBy === 'Nearest') list.sort((a, b) => a.distanceKm - b.distanceKm);
    if (sortBy === 'Highest EP') list.sort((a, b) => b.points - a.points);
    if (sortBy === 'Most Popular') list.sort((a, b) => b.joined - a.joined);
    if (sortBy === 'Soonest') list.sort((a, b) => a.daysAway - b.daysAway);

    return list;
  }, [category, location, sortBy]);

  const toggleFav = (item: ExploreOpportunity) => {
    setFavorites((prev) => {
      const exists = prev.includes(item.id);
      showToast(exists ? `Removed "${item.title}" from saved.` : `Saved "${item.title}"!`);
      return exists ? prev.filter((id) => id !== item.id) : [...prev, item.id];
    });
  };

  const handleJoin = (item: ExploreOpportunity) => {
    if (item.id === 'yamuna-lake-cleanup') {
      setCleanupModalOpen(true);
      return;
    }
    if (item.id === 'water-8-trees') {
      setWaterModalOpen(true);
      return;
    }
    if (item.id === 'inspect-10-neem') {
      setNeemModalOpen(true);
      return;
    }
    setJoinedIds((prev) => {
      if (prev.includes(item.id)) {
        showToast(`Already joined "${item.title}"!`);
        return prev;
      }
      showToast(`Joined "${item.title}" (+${item.points} EP upon verification).`);
      return [...prev, item.id];
    });
  };

  return (
    <div className="space-y-4">
      {/* Scenic Forest Hero Header */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#dcebe2] bg-[#e9f7ee] px-5 py-5 shadow-eco-card sm:px-6 sm:py-6">
        <img
          src="/images/green-movement-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(244, 252, 247, 0.97) 0%, rgba(236, 250, 242, 0.90) 44%, rgba(220, 245, 232, 0.42) 72%, rgba(210, 240, 224, 0.10) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[540px]">
          <h1 className="flex flex-wrap items-center gap-2 text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[34px]">
            <span>Explore</span>
            <span className="text-[#188c3b]">Opportunities</span>
            <Leaf className="h-6 w-6 fill-[#34ba28] text-[#28a124]" />
          </h1>
          <p className="mt-1 text-[14px] leading-relaxed text-[#24483a] sm:text-[15px]">
            Discover and contribute to environmental projects in your area. Join, maintain, inspect
            and earn EP.
          </p>
        </div>
      </section>

      {/* Main Content + Shared Right Gamification Column */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Category Filter Pills */}
          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5">
            {EXPLORE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                    active
                      ? 'bg-[#127a34] text-white shadow-[0_8px_18px_-8px_rgba(18,122,52,0.55)]'
                      : 'border border-[#dcebe2] bg-white text-[#23433a] hover:border-[#96d4aa] hover:bg-[#effaf2]'
                  }`}
                >
                  <CategoryIcon
                    category={cat}
                    className={`h-3.5 w-3.5 ${
                      active
                        ? 'text-[#d9f99d]'
                        : cat === 'Cleanup'
                        ? 'text-[#0284c7]'
                        : cat === 'Maintenance'
                        ? 'text-[#0ea5e9]'
                        : 'text-[#1c8a3d]'
                    }`}
                  />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Location, Sort & Map View Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Location Dropdown */}
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#0e6b35]" />
                <select
                  aria-label="Filter by location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-9 appearance-none rounded-full border border-[#d6e7dd] bg-white pl-8 pr-8 text-[12.5px] font-semibold text-[#0d2329] shadow-sm transition-colors hover:border-[#9fd6b1] focus:border-[#16803c] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                >
                  {EXPLORE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      Location: {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#476065]" />
              </div>

              {/* Sort Dropdown */}
              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#0e6b35]" />
                <select
                  aria-label="Sort opportunities"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ExploreSortOption)}
                  className="h-9 appearance-none rounded-full border border-[#d6e7dd] bg-white pl-8 pr-8 text-[12.5px] font-semibold text-[#0d2329] shadow-sm transition-colors hover:border-[#9fd6b1] focus:border-[#16803c] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                >
                  {EXPLORE_SORT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      Sort: {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#476065]" />
              </div>
            </div>

            {/* Map View Toggle */}
            <button
              type="button"
              onClick={() => setMapView((v) => !v)}
              aria-pressed={mapView}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[12.5px] font-bold shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                mapView
                  ? 'border-[#127a34] bg-[#127a34] text-white'
                  : 'border-[#c6e2cf] bg-white text-[#0d3b26] hover:border-[#1c8a3d] hover:bg-[#effaf2]'
              }`}
            >
              {mapView ? (
                <>
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Grid View</span>
                </>
              ) : (
                <>
                  <MapIcon className="h-3.5 w-3.5 text-[#15803d]" />
                  <span>Map View</span>
                </>
              )}
            </button>
          </div>

          {/* Grid View / Map View Switch */}
          <AnimatePresence mode="wait">
            {mapView ? (
              <motion.div
                key="explore-map"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <ExploreMapView items={filteredItems} joinedIds={joinedIds} onJoin={handleJoin} />
              </motion.div>
            ) : (
              <motion.div
                key={`explore-grid-${category}-${location}-${sortBy}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {filteredItems.length === 0 ? (
                  <div className="rounded-3xl border border-[#dcebe2] bg-white p-10 text-center shadow-eco-card">
                    <p className="text-[15px] font-bold text-[#0d2329]">
                      No opportunities match your current filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory('All Opportunities');
                        setLocation('Delhi NCR');
                      }}
                      className="mt-3 rounded-full bg-[#127a34] px-5 py-2 text-[13px] font-bold text-white hover:bg-[#0d5e27]"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredItems.map((item) => {
                      const isFav = favorites.includes(item.id);
                      const isJoined = joinedIds.includes(item.id);
                      const isYamuna = item.id === 'yamuna-lake-cleanup';
                      const isWatering = item.id === 'water-8-trees';
                      const isNeem = item.id === 'inspect-10-neem';
                      return (
                        <article
                          key={item.id}
                          onClick={() => {
                            if (isYamuna) setCleanupModalOpen(true);
                            if (isWatering) setWaterModalOpen(true);
                            if (isNeem) setNeemModalOpen(true);
                          }}
                          className={`group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#dcebe2] bg-white shadow-eco-card transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-eco-hover ${
                            isYamuna || isWatering || isNeem ? 'cursor-pointer' : ''
                          }`}
                        >
                          {/* Image + Category Badge + Heart */}
                          <div className="relative h-[120px] w-full overflow-hidden">
                            <img
                              src={item.image}
                              alt={item.alt}
                              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                item.id === 'inspect-10-neem'
                                  ? 'object-left scale-[1.8] origin-left group-hover:scale-[1.9]'
                                  : item.id === 'water-8-trees'
                                  ? 'object-right'
                                  : ''
                              }`}
                            />
                            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0d3b26] shadow-sm backdrop-blur-sm">
                              <CategoryIcon
                                category={item.category}
                                className={`h-3 w-3 ${
                                  item.category === 'Cleanup'
                                    ? 'text-[#0284c7]'
                                    : item.category === 'Maintenance'
                                    ? 'text-[#0ea5e9]'
                                    : item.category === 'Awareness'
                                    ? 'text-[#d97706]'
                                    : 'text-[#15803d]'
                                }`}
                              />
                              <span>{item.category}</span>
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFav(item);
                              }}
                              aria-label={isFav ? 'Remove from saved' : 'Save opportunity'}
                              className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-colors hover:bg-black/45"
                            >
                              <Heart
                                className={`h-4 w-4 ${isFav ? 'fill-[#ef4444] text-[#ef4444]' : ''}`}
                              />
                            </button>
                          </div>

                          {/* Card Body */}
                          <div className="flex flex-1 flex-col p-3.5">
                            <h3 className="text-[14.5px] font-extrabold leading-snug text-[#0d2329]">
                              {item.title}
                            </h3>

                            {/* Location & Date */}
                            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-[#4a656a]">
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="h-3 w-3 shrink-0 text-[#1c7c41]" />
                                <span className="truncate">{item.location}</span>
                              </span>

                              {item.isUrgent ? (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ffedd5] px-2 py-0.5 text-[10.5px] font-bold text-[#c2410c]">
                                  <AlertTriangle className="h-2.5 w-2.5" />
                                  {item.dateLabel}
                                </span>
                              ) : (
                                <span className="inline-flex shrink-0 items-center gap-1 text-[#526c70]">
                                  <Calendar className="h-3 w-3 text-[#dc2626]" />
                                  {item.dateLabel}
                                </span>
                              )}
                            </div>

                            <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#4b656a]">
                              {item.description}
                            </p>

                            {/* Participants & EP Badge */}
                            <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                              <div className="flex items-center gap-1.5">
                                <div className="flex -space-x-1.5">
                                  {AVATAR_COLORS.map((bg, i) => (
                                    <span
                                      key={i}
                                      className={`flex h-5 w-5 items-center justify-center rounded-full ${bg} text-[8.5px] font-bold text-white ring-1.5 ring-white`}
                                      aria-hidden="true"
                                    >
                                      {['A', 'R', 'P'][i]}
                                    </span>
                                  ))}
                                </div>
                                <span className="text-[11px] font-bold text-[#2d464c]">
                                  +{item.joined + (isJoined ? 1 : 0)} joined
                                </span>
                              </div>

                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#fef3c7] to-[#fde68a] px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#163322]">
                                <Coins className="h-3 w-3 fill-[#eab308] text-[#a16207]" />+
                                {item.points} EP
                              </span>
                            </div>

                            {/* Action Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJoin(item);
                              }}
                              className={`group/btn mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-[12.5px] font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
                                isJoined
                                  ? 'border border-[#86efac] bg-[#dcfce7] text-[#14532d]'
                                  : 'border border-[#157a34]/70 bg-white text-[#0d3b26] hover:bg-[#127a34] hover:text-white'
                              }`}
                            >
                              <span>{isJoined ? 'Joined' : item.ctaLabel}</span>
                              {isJoined ? (
                                <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                              ) : (
                                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* REUSED Right-Side Gamification Widgets */}
        <div className="xl:col-span-4">
          <GamificationSidebarWidgets />
        </div>
      </div>

      {/* Shared Yamuna Lake Cleanup Squad Modal */}
      <CleanupSquadModal
        open={cleanupModalOpen}
        onClose={() => setCleanupModalOpen(false)}
        hasJoined={joinedIds.includes('yamuna-lake-cleanup')}
        onJoinSquad={(role: CleanupRoleOption) => {
          setJoinedIds((prev) =>
            prev.includes('yamuna-lake-cleanup') ? prev : [...prev, 'yamuna-lake-cleanup']
          );
          showToast(
            `Joined Yamuna Lake Cleanup as ${role.title} (+${role.points} EP upon verification).`
          );
        }}
        onCheckInComplete={(role: CleanupRoleOption) => {
          setJoinedIds((prev) =>
            prev.includes('yamuna-lake-cleanup') ? prev : [...prev, 'yamuna-lake-cleanup']
          );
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
