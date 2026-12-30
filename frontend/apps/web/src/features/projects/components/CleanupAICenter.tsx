import {
  ClipboardList,
  Droplets,
  Flame,
  Info,
  Leaf,
  Maximize2,
  Recycle,
  RefreshCw,
  Shield,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { CLEANUP_ZONES, type CleanupZone } from '../data/cleanupPlannerData';

interface CleanupAICenterProps {
  selectedZone: CleanupZone;
  onSelectZone: (zone: CleanupZone) => void;
  regenerating: boolean;
  onRegenerate: () => void;
  onMapNotice: () => void;
}

/**
 * Center Column: AI Cleanup Planner
 * 1. Interactive Yamuna Lake Cleanup Hotspot Analysis Map + Recommended Zone Card
 * 2. Resource & Planning Estimation (6 dynamic uniform cards)
 * 3. Waste Segregation Plan + Estimated Cost card (matching neutral style)
 */
export default function CleanupAICenter({
  selectedZone,
  onSelectZone,
  regenerating,
  onRegenerate,
  onMapNotice,
}: CleanupAICenterProps) {
  const recKg = Math.round((selectedZone.estWasteKg * selectedZone.recyclablePct) / 100);
  const orgKg = Math.round((selectedZone.estWasteKg * selectedZone.organicPct) / 100);
  const nonRecKg = selectedZone.estWasteKg - recKg - orgKg;

  const pinStyles: Record<CleanupZone['pinColor'], { border: string; badge: string; dot: string }> = {
    red: {
      border: 'border-[#fca5a5]',
      badge: 'text-[#b91c1c]',
      dot: 'bg-[#dc2626]',
    },
    amber: {
      border: 'border-[#fcd34d]',
      badge: 'text-[#b45309]',
      dot: 'bg-[#f59e0b]',
    },
    green: {
      border: 'border-[#86efac]',
      badge: 'text-[#15803d]',
      dot: 'bg-[#16a34a]',
    },
  };

  return (
    <section
      className="space-y-4 rounded-[24px] border-[1.5px] border-[#9ed4b1] p-4 shadow-[0_16px_34px_-14px_rgba(12,78,42,0.22),0_3px_10px_rgba(12,78,42,0.06)] sm:p-5"
      style={{
        background:
          'linear-gradient(180deg, #e3f6ea 0%, #ebf9f1 55%, #e2f5e9 100%)',
      }}
    >
      {/* Header + Regenerate Plan — stays single row on sm+ */}
      <div className="flex flex-col gap-3 border-b border-[#bfe2cb] pb-3.5 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#22c55e] to-[#15803d] text-white shadow-md">
            <Sparkles className="h-6 w-6 fill-[#d9f99d]" strokeWidth={2.4} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[18.5px] font-extrabold leading-tight text-[#0b3320]">
              AI Cleanup Planner
            </h2>
            <p className="text-[11.5px] font-medium leading-snug text-[#3e5c54]">
              Find cleanup hotspots, estimate waste, plan resources, and create volunteer tasks.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          className="inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 self-start rounded-full border-[1.5px] border-[#9fd4b2] bg-white px-4 text-[12.5px] font-extrabold text-[#0f5428] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#e5f8ea] sm:self-center"
        >
          <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} strokeWidth={2.5} />
          <span>{regenerating ? 'Updating...' : 'Regenerate Plan'}</span>
        </button>
      </div>

      {/* 1. Cleanup Hotspot Analysis (Interactive Yamuna Lake Map + Zone Card) */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-[14.5px] font-extrabold text-[#0d2329]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#127a34] text-[12px] font-black text-white shadow-sm">
              1
            </span>
            <span>Cleanup Hotspot Analysis</span>
            <span className="font-semibold text-[#4a656a]">(Near You)</span>
          </h3>
          <button
            type="button"
            onClick={onMapNotice}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>View on Map</span>
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Interactive Yamuna Lake Map */}
          <div className="relative h-[242px] overflow-hidden rounded-2xl border-[1.5px] border-[#9fd4b2] bg-[#e2f2e7] shadow-[0_6px_16px_-10px_rgba(10,60,34,0.18)] md:col-span-7">
            <svg
              viewBox="0 0 420 240"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <pattern id="cGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path
                    d="M 30 0 L 0 0 0 30"
                    fill="none"
                    stroke="#a5cfb6"
                    strokeWidth="0.6"
                    opacity="0.45"
                  />
                </pattern>
                <linearGradient id="lakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7dd3fc" />
                  <stop offset="55%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0ea5e9" />
                </linearGradient>
              </defs>

              <rect width="420" height="240" fill="url(#cGrid)" />
              {/* Park land masses & connecting roads */}
              <path
                d="M 0 118 Q 100 92 200 124 T 420 110"
                fill="none"
                stroke="#ffffff"
                strokeWidth="7"
                opacity="0.82"
              />
              <path
                d="M 190 0 Q 240 120 218 240"
                fill="none"
                stroke="#ffffff"
                strokeWidth="6"
                opacity="0.72"
              />
              <ellipse cx="64" cy="116" rx="48" ry="38" fill="#bfecc9" opacity="0.75" />
              <ellipse cx="364" cy="134" rx="46" ry="42" fill="#bfecc9" opacity="0.7" />

              {/* Yamuna Lake organic water shape */}
              <path
                d="M 148 54 C 192 32 256 44 294 82 C 324 112 318 158 286 184 C 244 218 158 214 126 176 C 102 148 112 72 148 54 Z"
                fill="url(#lakeGrad)"
                stroke="#e0f2fe"
                strokeWidth="4"
                opacity="0.92"
              />

              {/* Subtle heat glow blobs around each zone */}
              {CLEANUP_ZONES.map((z) => (
                <ellipse
                  key={`heat-${z.id}`}
                  cx={z.heatPos.cx}
                  cy={z.heatPos.cy}
                  rx={z.heatPos.rx}
                  ry={z.heatPos.ry}
                  fill={z.heatPos.color}
                  opacity={selectedZone.id === z.id ? 0.95 : 0.55}
                />
              ))}

              <text
                x="212"
                y="122"
                textAnchor="middle"
                fill="#0c4a6e"
                fontSize="14"
                fontWeight="800"
              >
                Yamuna
              </text>
              <text
                x="212"
                y="139"
                textAnchor="middle"
                fill="#0c4a6e"
                fontSize="14"
                fontWeight="800"
              >
                Lake
              </text>
            </svg>

            {/* Expand hint button */}
            <button
              type="button"
              onClick={onMapNotice}
              aria-label="Open full map view notice"
              className="absolute right-2.5 top-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-lg border border-[#b7dec4] bg-white/95 text-[#0d3b26] shadow-sm hover:bg-[#e5f8ea]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>

            {/* 4 Interactive Zone Marker Pills with Bold Colored Trash Icons */}
            {CLEANUP_ZONES.map((zone) => {
              const active = selectedZone.id === zone.id;
              const style = pinStyles[zone.pinColor];
              const iconBg =
                zone.pinColor === 'red'
                  ? 'bg-[#dc2626]'
                  : zone.pinColor === 'amber'
                    ? 'bg-[#f59e0b]'
                    : 'bg-[#16a34a]';
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone)}
                  style={{ left: `${zone.mapPos.x}%`, top: `${zone.mapPos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border-[1.5px] bg-white/95 px-2.5 py-1.5 text-left shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#127a34] ${
                    active
                      ? 'z-20 scale-105 border-[#127a34] ring-2 ring-[#22c55e]/40'
                      : `z-10 ${style.border}`
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBg} text-white shadow-sm`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                    </span>
                    <div className="leading-tight">
                      <p className="whitespace-nowrap text-[10.5px] font-extrabold text-[#0d2329]">
                        {zone.shortLabel}
                      </p>
                      <p className={`text-[9.5px] font-bold ${style.badge}`}>
                        {zone.priority}
                      </p>
                      <p className="text-[10.5px] font-black text-[#0d2329]">
                        ~ {zone.estWasteKg} kg
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Recommended Cleanup Zone Card */}
          <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#b2ddc1] bg-white p-3.5 shadow-[0_8px_18px_-10px_rgba(10,60,34,0.16)] md:col-span-5">
            <div>
              <h4 className="text-[13.5px] font-extrabold text-[#0d2329]">
                Recommended Cleanup Zone
              </h4>
              <div className="mt-2.5 flex items-start gap-2.5">
                <img
                  src={selectedZone.image}
                  alt={selectedZone.name}
                  className="h-14 w-16 shrink-0 rounded-xl border border-[#dcebe2] object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold leading-tight text-[#0d2329]">
                    Yamuna Lake
                  </p>
                  <p className="text-[12px] font-semibold text-[#355156]">
                    {selectedZone.shortLabel}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      selectedZone.pinColor === 'red'
                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                        : selectedZone.pinColor === 'amber'
                          ? 'bg-[#fef3c7] text-[#b45309]'
                          : 'bg-[#dcfce7] text-[#15803d]'
                    }`}
                  >
                    {selectedZone.priority}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t border-[#e2f0e6] pt-3 text-[11.5px] font-semibold text-[#2a454a]">
              <p className="flex items-center gap-1.5">
                <Trash2 className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                <span>
                  Estimated Waste: <strong className="text-[#0d2329]">{selectedZone.wasteRangeLabel}</strong>
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <Maximize2 className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                <span>
                  Area Coverage: <strong className="text-[#0d2329]">{selectedZone.areaCoverage}</strong>
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <Recycle className="h-3.5 w-3.5 shrink-0 text-[#16a34a]" />
                <span>
                  Waste Type: <strong className="text-[#0d2329]">{selectedZone.wasteType}</strong>
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <Leaf className="h-3.5 w-3.5 shrink-0 text-[#16a34a]" />
                <span>
                  Impact: <strong className="text-[#0d2329]">{selectedZone.impactLabel}</strong>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Resource & Planning Estimation (AI Generated) */}
      <div>
        <h3 className="mb-2 flex items-center gap-2 text-[14.5px] font-extrabold text-[#0d2329]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#127a34] text-[12px] font-black text-white shadow-sm">
            2
          </span>
          <span>Resource &amp; Planning Estimation</span>
          <span className="font-semibold text-[#4a656a]">(AI Generated Demo)</span>
        </h3>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { icon: Users, label: 'Volunteers', value: selectedZone.volunteersRange, bg: 'bg-[#dcfce7]', fg: 'text-[#15803d]' },
            { icon: ClipboardList, label: 'Cleanup Area', value: selectedZone.areaCoverage, bg: 'bg-[#d1fae5]', fg: 'text-[#047857]' },
            { icon: Trash2, label: 'Est. Waste', value: `~ ${selectedZone.estWasteKg} kg`, bg: 'bg-[#dcfce7]', fg: 'text-[#166534]' },
            { icon: ShoppingBag, label: 'Garbage Bags', value: `~ ${selectedZone.bagsCount}`, bg: 'bg-[#d9f99d]/70', fg: 'text-[#3f6212]' },
            { icon: Shield, label: 'Gloves', value: `~ ${selectedZone.glovesPairs} pairs`, bg: 'bg-[#e0f2fe]', fg: 'text-[#0369a1]' },
            { icon: Wrench, label: 'Tools', value: selectedZone.tools, bg: 'bg-[#dcfce7]', fg: 'text-[#14532d]', small: true },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#b7dfc4] bg-white px-2.5 py-3 text-center shadow-[0_6px_14px_-8px_rgba(10,60,34,0.14)]"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.fg} shadow-sm`}
                >
                  <Icon className="h-[21px] w-[21px]" strokeWidth={2.6} />
                </span>
                <p className="mt-2 text-[10.5px] font-bold text-[#4a656a]">{stat.label}</p>
                <p
                  className={`mt-0.5 font-extrabold leading-tight text-[#0d2329] ${
                    stat.small ? 'text-[10.5px]' : 'text-[13px]'
                  }`}
                >
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Waste Segregation Plan + Estimated Cost */}
      <div>
        <h3 className="mb-2 flex items-center gap-2 text-[14.5px] font-extrabold text-[#0d2329]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#127a34] text-[12px] font-black text-white shadow-sm">
            3
          </span>
          <span>Waste Segregation Plan</span>
        </h3>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          {/* Recyclable */}
          <div className="rounded-2xl border-[1.5px] border-[#86d4a4] bg-[#ecfaf1] p-3 text-center shadow-sm sm:col-span-3">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#22c55e] to-[#15803d] text-white shadow-md">
              <Recycle className="h-6 w-6" strokeWidth={2.6} />
            </span>
            <p className="mt-2 text-[12.5px] font-extrabold text-[#14532d]">Recyclable</p>
            <p className="text-[13px] font-black text-[#0d2329]">
              ~ {selectedZone.recyclablePct}% ({recKg} kg)
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-[#3f6152]">Plastic, Paper, Metal</p>
          </div>

          {/* Organic */}
          <div className="rounded-2xl border-[1.5px] border-[#f4c96b] bg-[#fef8e6] p-3 text-center shadow-sm sm:col-span-3">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#d97706] text-white shadow-md">
              <Leaf className="h-6 w-6 fill-[#fde68a]" strokeWidth={2.4} />
            </span>
            <p className="mt-2 text-[12.5px] font-extrabold text-[#92400e]">Organic</p>
            <p className="text-[13px] font-black text-[#0d2329]">
              ~ {selectedZone.organicPct}% ({orgKg} kg)
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-[#6b5531]">Leaves, Food Waste</p>
          </div>

          {/* Non-Recyclable */}
          <div className="rounded-2xl border-[1.5px] border-[#f39e9e] bg-[#fef0f0] p-3 text-center shadow-sm sm:col-span-3">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f87171] to-[#dc2626] text-white shadow-md">
              <Flame className="h-6 w-6 fill-[#fecaca]" strokeWidth={2.4} />
            </span>
            <p className="mt-2 text-[12.5px] font-extrabold text-[#991b1b]">Non-Recyclable</p>
            <p className="text-[13px] font-black text-[#0d2329]">
              ~ {selectedZone.nonRecyclablePct}% ({nonRecKg} kg)
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-[#704646]">Multi-layer, Others</p>
          </div>

          {/* Estimated Cost (neutral white surface matching neighbors — bold colored icon) */}
          <div className="flex flex-col items-center justify-center rounded-2xl border-[1.5px] border-[#b2ddc1] bg-white p-3 text-center shadow-sm sm:col-span-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#16a34a] to-[#0f5428] text-white shadow-md">
              <Wallet className="h-6 w-6" strokeWidth={2.4} />
            </span>
            <p className="mt-2 text-[12px] font-extrabold text-[#0d2329]">Estimated Cost</p>
            <p className="text-[9.5px] font-semibold text-[#5e777c]">(Consumables &amp; Logistics)</p>
            <p className="mt-0.5 text-[13.5px] font-black text-[#0d2329]">
              ₹{selectedZone.costMin.toLocaleString()} – ₹{selectedZone.costMax.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Illustrative Disclaimer */}
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#526c70]">
        <Info className="h-3.5 w-3.5 shrink-0" />
        <span>
          <Droplets className="mr-1 inline h-3 w-3 text-[#0284c7]" />
          Illustrative AI estimates only — confirm municipal permissions, live waste conditions,
          and actual costs locally before launching.
        </span>
      </p>
    </section>
  );
}
