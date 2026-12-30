import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Droplets,
  Globe,
  Recycle,
  RotateCcw,
  TreePine,
  Trophy,
  Users,
} from 'lucide-react';
import EcoWorldCanvas from './EcoWorldCanvas';
import EcoWorldInspector from './EcoWorldInspector';
import {
  DEFAULT_CAMERA_POS,
  DEFAULT_CAMERA_TARGET,
} from './EcoWorldScene';
import {
  MAPPED_TREES,
  MOCK_AWARENESS_PAVILION,
  MOCK_INFRASTRUCTURE,
  MOCK_RECYCLING_HUB,
  MOCK_WATER_SEGMENTS,
  WORLD_SUMMARY,
  type SelectedWorldObject,
  type WorldCategory,
} from '../data/ecoWorldData';
import { EcoWorldEntityRegistry } from '../data/ecoWorldRegistry';

const CATEGORY_PILLS: Array<{
  id: WorldCategory;
  label: string;
  icon: typeof Globe;
}> = [
  { id: 'all', label: 'All', icon: Globe },
  { id: 'trees', label: 'Trees', icon: TreePine },
  { id: 'water', label: 'Water', icon: Droplets },
  { id: 'recycling', label: 'Recycling', icon: Recycle },
  { id: 'awareness', label: 'Awareness', icon: BookOpen },
];

/** Subtle animated number counter for the compact EcoWorld HUD. */
function AnimatedMetric({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 750;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <>
      {display.toLocaleString()}
      {suffix}
    </>
  );
}

/**
 * Dedicated immersive full-page 3D My EcoWorld experience at /app/eco-world.
 * Displays floating frosted-glass HUD, category filters, camera reset,
 * verified-only world objects, and interactive object inspector drawer.
 */
export default function MyEcoWorldPage() {
  const [activeCategory, setActiveCategory] = useState<WorldCategory>('all');
  const [selectedObject, setSelectedObject] = useState<SelectedWorldObject | null>(null);
  const [focusRequest, setFocusRequest] = useState<{
    pos: [number, number, number];
    target: [number, number, number];
    id: number;
  } | null>(null);

  // Build stable Entity Registry mapping every selectable scene object ID to its record
  // (decorative perimeter trees are intentionally excluded).
  const registry = useMemo(() => {
    const reg = new EcoWorldEntityRegistry();
    MAPPED_TREES.forEach((t) =>
      reg.register({
        id: t.id,
        kind: 'tree',
        selectable: true,
        record: { kind: 'tree', data: t },
        focusPos: t.worldPos,
      })
    );
    MOCK_WATER_SEGMENTS.forEach((w) =>
      reg.register({
        id: w.id,
        kind: 'water',
        selectable: true,
        record: { kind: 'water', data: w },
        focusPos: w.worldCenter,
      })
    );
    reg.register({
      id: MOCK_RECYCLING_HUB.id,
      kind: 'recycling',
      selectable: true,
      record: { kind: 'recycling', data: MOCK_RECYCLING_HUB },
      focusPos: MOCK_RECYCLING_HUB.worldPos,
    });
    reg.register({
      id: MOCK_AWARENESS_PAVILION.id,
      kind: 'awareness',
      selectable: true,
      record: { kind: 'awareness', data: MOCK_AWARENESS_PAVILION },
      focusPos: MOCK_AWARENESS_PAVILION.worldPos,
    });
    MOCK_INFRASTRUCTURE.forEach((inf) =>
      reg.register({
        id: inf.id,
        kind: 'infrastructure',
        selectable: true,
        record: { kind: 'infrastructure', data: inf },
        focusPos: inf.worldPos,
      })
    );
    return reg;
  }, []);

  const handleSelectObject = useCallback(
    (
      obj: SelectedWorldObject,
      targetPos: [number, number, number],
      zoomClose = false
    ) => {
      const entry = registry.getById(obj.data.id);
      const resolved = entry ? entry.record : obj;
      setSelectedObject(resolved);
      const offset: [number, number, number] = zoomClose
        ? [2.7, 2.5, 4.1]
        : [4.8, 4.6, 7.2];
      setFocusRequest({
        pos: [targetPos[0] + offset[0], targetPos[1] + offset[1], targetPos[2] + offset[2]],
        target: targetPos,
        id: Date.now(),
      });
    },
    [registry]
  );

  const handleResetCamera = useCallback(() => {
    setSelectedObject(null);
    setFocusRequest({
      pos: DEFAULT_CAMERA_POS,
      target: DEFAULT_CAMERA_TARGET,
      id: Date.now(),
    });
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#cfeefd]">
      {/* Live Interactive 3D World Canvas (with WebGL Fallback) */}
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#d8f3ff] to-[#e6f8ee]">
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-white/85 px-8 py-6 shadow-lg backdrop-blur-md">
              <Globe className="h-9 w-9 animate-spin text-[#15803d]" />
              <p className="text-[14px] font-extrabold text-[#0c2620]">
                Loading My EcoWorld 3D...
              </p>
            </div>
          </div>
        }
      >
        <EcoWorldCanvas
          trees={MAPPED_TREES}
          waterSegments={MOCK_WATER_SEGMENTS}
          recyclingHub={MOCK_RECYCLING_HUB}
          awarenessPavilion={MOCK_AWARENESS_PAVILION}
          activeCategory={activeCategory}
          selectedObject={selectedObject}
          focusRequest={focusRequest}
          onSelectObject={handleSelectObject}
        />
      </Suspense>

      {/* Top Floating Frosted-Glass HUD Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        {/* Left: Back to Dashboard + Branding */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
          <Link
            to="/app/home"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/90 bg-white/88 px-3.5 text-[12.5px] font-extrabold text-[#0c3e24] shadow-md backdrop-blur-md transition-all hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
            <span>Dashboard</span>
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-white/90 bg-white/88 px-4 py-1.5 shadow-md backdrop-blur-md">
            <img
              src="/images/ecoquest-logo.png"
              alt="EcoQuest logo"
              className="h-7 w-7 object-contain"
            />
            <span className="text-[16px] font-black text-[#092b1d]">My EcoWorld</span>
            <span className="hidden rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#92400e] sm:inline-block">
              Illustrative Demo
            </span>
          </div>
        </div>

        {/* Right: Compact Environmental Impact Stats */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {[
            {
              icon: TreePine,
              label: 'Trees',
              value: WORLD_SUMMARY.verifiedTrees,
              suffix: ` (${WORLD_SUMMARY.sustainedTrees} est.)`,
              cls: 'text-[#15803d]',
            },
            {
              icon: Droplets,
              label: 'Water',
              value: WORLD_SUMMARY.restoredWaterSegments,
              suffix: `/${WORLD_SUMMARY.totalWaterSegments}`,
              cls: 'text-[#0284c7]',
            },
            {
              icon: Recycle,
              label: 'Recycled',
              value: WORLD_SUMMARY.wasteRecycledKg,
              suffix: ' kg',
              cls: 'text-[#0f766e]',
            },
            {
              icon: Users,
              label: 'Reached',
              value: WORLD_SUMMARY.peopleReached,
              suffix: '',
              cls: 'text-[#b45309]',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center gap-2 rounded-2xl border border-white/90 bg-white/88 px-3 py-1.5 shadow-md backdrop-blur-md"
              >
                <Icon className={`h-4 w-4 shrink-0 ${stat.cls}`} strokeWidth={2.5} />
                <div className="leading-none">
                  <p className="text-[9.5px] font-bold uppercase tracking-wide text-[#526c70]">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-black text-[#0d2329]">
                    <AnimatedMetric value={stat.value} suffix={stat.suffix} />
                  </p>
                </div>
              </div>
            );
          })}

          <div className="hidden items-center gap-2 rounded-2xl border border-[#f2c44b] bg-[#fef9c3]/95 px-3 py-1.5 shadow-md backdrop-blur-md xl:flex">
            <Trophy className="h-4 w-4 text-[#92400e]" strokeWidth={2.5} />
            <div className="leading-none">
              <p className="text-[9.5px] font-bold text-[#854d0e]">
                Lv. {WORLD_SUMMARY.level} {WORLD_SUMMARY.levelTitle}
              </p>
              <p className="mt-0.5 text-[12.5px] font-black text-[#472c00]">
                <AnimatedMetric value={WORLD_SUMMARY.ecoPoints} suffix=" EP" />
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Bottom Floating Controls: Category Filters + Reset Camera */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center justify-center gap-2 px-4 sm:bottom-5">
        <div className="pointer-events-auto no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/90 bg-white/88 p-1.5 shadow-[0_14px_30px_-10px_rgba(4,40,24,0.28)] backdrop-blur-xl">
          {CATEGORY_PILLS.map(({ id, label, icon: Icon }) => {
            const active = activeCategory === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveCategory(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-extrabold transition-all ${
                  active
                    ? 'bg-[#127a34] text-white shadow-sm'
                    : 'text-[#1c3b32] hover:bg-[#e6f7eb]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
                <span>{label}</span>
              </button>
            );
          })}

          <span className="mx-1 h-5 w-px bg-[#d6e5dc]" aria-hidden="true" />

          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-extrabold text-[#14532d] hover:bg-[#e6f7eb]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Reset Camera</span>
          </button>
        </div>

        <p className="hidden rounded-full bg-white/75 px-3 py-0.5 text-[10.5px] font-semibold text-[#1e4638] backdrop-blur-md sm:block">
          Click to inspect &bull; Double-click to focus &bull; Drag to rotate &bull; Scroll to zoom
        </p>
      </div>

      {/* Interactive Object Inspector Drawer — closing returns smoothly to exploration view */}
      <EcoWorldInspector selected={selectedObject} onClose={handleResetCamera} />
    </div>
  );
}
