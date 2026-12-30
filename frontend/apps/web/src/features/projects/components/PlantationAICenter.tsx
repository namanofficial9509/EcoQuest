import { useState } from 'react';
import {
  ArrowLeftRight,
  CalendarClock,
  Check,
  ClipboardList,
  Droplets,
  Info,
  Leaf,
  MapPin,
  Maximize2,
  RefreshCw,
  Shield,
  Sparkles,
  Sprout,
  Sun,
  Trees,
} from 'lucide-react';
import {
  PLANTATION_SITES,
  TREE_SPECIES,
  type PlantationSite,
  type TreeSpeciesOption,
} from '../data/plantationPlannerData';

interface PlantationAICenterProps {
  selectedSite: PlantationSite;
  onSelectSite: (site: PlantationSite) => void;
  selectedSpecies: TreeSpeciesOption;
  onSelectSpecies: (species: TreeSpeciesOption) => void;
  target: number;
  unit: string;
  regenerating: boolean;
  onRegenerate: () => void;
  onMapNotice: () => void;
}

/**
 * Center Column: AI Plantation Planner
 * - Recommended sites on an interactive stylized map + selected site metrics
 * - 4 selectable native species cards with ecological rationale toggle
 * - Dynamic Plantation Plan & Requirements + Estimated Cost breakdown
 */
export default function PlantationAICenter({
  selectedSite,
  onSelectSite,
  selectedSpecies,
  onSelectSpecies,
  target,
  unit,
  regenerating,
  onRegenerate,
  onMapNotice,
}: PlantationAICenterProps) {
  const [showWhy, setShowWhy] = useState(false);

  // Dynamic illustrative calculations scaled by target quantity & selected species
  const areaMin = Math.round(target * 10);
  const areaMax = Math.round(target * 12);
  const compostKg = Math.round(target * 2.5);
  const waterL = Math.round(target * 50);
  const costMin = Math.round(target * selectedSpecies.costMinPerUnit);
  const costMax = Math.round(target * selectedSpecies.costMaxPerUnit);

  return (
    <section
      className="space-y-4 rounded-[24px] border-[1.5px] border-[#9ed4b1] p-4 shadow-[0_16px_34px_-14px_rgba(12,78,42,0.22),0_3px_10px_rgba(12,78,42,0.06)] sm:p-5"
      style={{
        background:
          'linear-gradient(180deg, #e3f6ea 0%, #ebf9f1 55%, #e2f5e9 100%)',
      }}
    >
      {/* Header + Regenerate Plan button */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#bfe2cb] pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4ade80] to-[#15803d] text-white shadow-sm">
            <Sparkles className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <div>
            <h2 className="text-[19px] font-extrabold leading-tight text-[#0b3320]">
              AI Plantation Planner
            </h2>
            <p className="text-[12px] font-medium text-[#3e5c54]">
              Illustrative location, species, resource, cost and task estimates for your project.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#b8dfc5] bg-white px-4 text-[12.5px] font-bold text-[#0f5428] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#e5f8ea]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
          <span>{regenerating ? 'Updating...' : 'Regenerate Plan'}</span>
        </button>
      </div>

      {/* 1. Best Plantation Location (Interactive Map + Detail Card) */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[14.5px] font-extrabold text-[#0d2329]">
            <MapPin className="h-4 w-4 text-[#16a34a]" strokeWidth={2.5} />
            <span>Best Plantation Location</span>
            <span className="font-semibold text-[#4a656a]">(Illustrative Map)</span>
          </h3>
          <button
            type="button"
            onClick={onMapNotice}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>View More on Map</span>
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Interactive Stylized Map */}
          <div className="relative h-[196px] overflow-hidden rounded-2xl border-[1.5px] border-[#9fd4b2] bg-gradient-to-br from-[#d9f1e2] via-[#e7f5ed] to-[#d4ebf0] shadow-[0_6px_16px_-10px_rgba(10,60,34,0.18)] md:col-span-7">
            <svg
              viewBox="0 0 420 200"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <pattern id="pGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#9fcab1" strokeWidth="0.6" opacity="0.5" />
                </pattern>
              </defs>
              <rect width="420" height="200" fill="url(#pGrid)" />
              <path d="M 0 120 Q 190 70 420 135" fill="none" stroke="#ffffff" strokeWidth="8" opacity="0.85" />
              <path d="M 160 0 Q 210 105 180 200" fill="none" stroke="#ffffff" strokeWidth="7" opacity="0.8" />
              <ellipse cx="115" cy="96" rx="52" ry="30" fill="#b7ecc2" opacity="0.7" />
              <ellipse cx="315" cy="58" rx="46" ry="26" fill="#c7f2d0" opacity="0.65" />
            </svg>

            {/* User center pulse */}
            <div
              className="pointer-events-none absolute left-[44%] top-[52%] -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <span className="absolute -inset-4 animate-ping rounded-full bg-[#38bdf8]/35" />
              <span className="relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#0284c7] shadow-md" />
            </div>

            {/* Interactive location pins */}
            {PLANTATION_SITES.map((site) => {
              const active = selectedSite.id === site.id;
              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => onSelectSite(site)}
                  style={{ left: `${site.mapPos.x}%`, top: `${site.mapPos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-2.5 py-1 text-left shadow-md transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c] ${
                    active
                      ? 'z-20 border-[#14532d] bg-[#127a34] text-white'
                      : 'z-10 border-[#cde5d5] bg-white/95 text-[#0d3b26] hover:bg-[#ebfaef]'
                  }`}
                >
                  <p className="whitespace-nowrap text-[10.5px] font-extrabold leading-tight">
                    {site.name}
                  </p>
                  <p
                    className={`text-[9.5px] font-semibold leading-tight ${
                      active ? 'text-[#bef264]' : 'text-[#526c70]'
                    }`}
                  >
                    ~ {site.distanceKm} km
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Site Details Card */}
          <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#b2ddc1] bg-white p-3.5 shadow-[0_8px_18px_-10px_rgba(10,60,34,0.16)] md:col-span-5">
            <div className="flex items-start gap-2.5">
              <img
                src={selectedSite.image}
                alt={selectedSite.name}
                className={`h-14 w-14 shrink-0 rounded-xl object-cover ${
                  selectedSite.id === 'green-belt' ? 'object-left scale-105' : 'object-right'
                }`}
              />
              <div className="min-w-0">
                <h4 className="truncate text-[14px] font-extrabold text-[#0d2329]">
                  {selectedSite.name}
                </h4>
                <p className="text-[11.5px] font-medium text-[#526c70]">{selectedSite.areaLabel}</p>
                <span className="mt-1 inline-block rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-extrabold text-[#14532d]">
                  {selectedSite.tag}
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-[12px] font-semibold text-[#2a454a]">
              <p className="flex items-center gap-1.5">
                <Maximize2 className="h-3.5 w-3.5 text-[#15803d]" />
                Area: ~{selectedSite.baseAreaSqM.toLocaleString()} m²
              </p>
              <p className="flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5 text-[#eab308]" />
                Sunlight: {selectedSite.sunlight}
              </p>
              <p className="flex items-center gap-1.5">
                <Droplets className="h-3.5 w-3.5 text-[#0284c7]" />
                Water Access: {selectedSite.waterAccess}
              </p>
              <div className="pt-1">
                <div className="flex items-center justify-between text-[11.5px] font-extrabold text-[#14532d]">
                  <span>Suitability</span>
                  <span>{selectedSite.suitability}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#e3efe7]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22c55e] to-[#15803d] transition-all duration-300"
                    style={{ width: `${selectedSite.suitability}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. AI Recommended Tree Species (4 Selectable Cards) */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[14.5px] font-extrabold text-[#0d2329]">
            <Leaf className="h-4 w-4 fill-[#22c55e] text-[#14532d]" />
            <span>AI Recommended Tree Species</span>
            <span className="font-semibold text-[#4a656a]">(Delhi NCR)</span>
          </h3>
          <button
            type="button"
            onClick={() => setShowWhy((v) => !v)}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>Why these species?</span>
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>

        {showWhy && (
          <div className="mb-2.5 rounded-xl border border-[#cdebd5] bg-white px-3.5 py-2.5 text-[12px] text-[#284a3d]">
            <span className="font-extrabold">{selectedSpecies.commonName}:</span>{' '}
            {selectedSpecies.reason}{' '}
            <span className="italic text-[#526c70]">
              (Illustrative recommendation — verify local forest department guidelines before
              planting.)
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TREE_SPECIES.map((sp) => {
            const active = selectedSpecies.id === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => onSelectSpecies(sp)}
                className={`relative flex flex-col items-center rounded-2xl border p-3 text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c] ${
                  active
                    ? 'border-2 border-[#16a34a] bg-[#e2fbe9] shadow-[0_10px_22px_-10px_rgba(22,163,74,0.42)]'
                    : 'border-[1.5px] border-[#b7dfc4] bg-white shadow-[0_6px_14px_-8px_rgba(10,60,34,0.15)] hover:-translate-y-0.5 hover:border-[#7ec797]'
                }`}
              >
                <span
                  className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border ${
                    active
                      ? 'border-[#15803d] bg-[#15803d] text-white'
                      : 'border-[#cbd5e1] bg-white'
                  }`}
                >
                  {active && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6f9ea] text-[#15803d]">
                  <Sprout className="h-6 w-6 fill-[#86efac]" strokeWidth={2.2} />
                </div>
                <p className="mt-2 text-[14px] font-extrabold text-[#0d2329]">{sp.commonName}</p>
                <p className="text-[10px] italic text-[#526c70]">{sp.scientificName}</p>
                <span
                  className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-[#dcfce7] text-[#14532d]'
                      : 'bg-[#f1f8f4] text-[#355156]'
                  }`}
                >
                  {sp.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Plantation Plan & Requirements */}
      <div className="rounded-2xl border-[1.5px] border-[#b2ddc1] bg-white p-4 shadow-[0_8px_18px_-10px_rgba(10,60,34,0.16)]">
        <h3 className="flex items-center gap-1.5 border-b border-[#e2f0e6] pb-2.5 text-[13.5px] font-extrabold text-[#0d2329]">
          <ClipboardList className="h-4 w-4 text-[#15803d]" />
          <span>Plantation Plan &amp; Requirements</span>
          <span className="text-[11px] font-semibold text-[#5e777c]">(AI Generated Demo)</span>
        </h3>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="flex items-start gap-2">
            <Trees className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]" />
            <div>
              <p className="text-[10.5px] font-medium text-[#5e777c]">Target</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">
                {target} {unit}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Maximize2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
            <div>
              <p className="text-[10.5px] font-medium text-[#5e777c]">Estimated Area</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">
                ~{areaMin.toLocaleString()}–{areaMax.toLocaleString()} m²
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
            <div>
              <p className="text-[10.5px] font-medium text-[#5e777c]">Spacing</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">{selectedSpecies.spacing}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
            <div>
              <p className="text-[10.5px] font-medium text-[#5e777c]">Maintenance</p>
              <p className="text-[11.5px] font-bold leading-snug text-[#0d2329]">
                Watering, mulching, periodic checks
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Estimated Requirements & Cost */}
      <div className="rounded-2xl border-[1.5px] border-[#b2ddc1] bg-white p-4 shadow-[0_8px_18px_-10px_rgba(10,60,34,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2f0e6] pb-2.5">
          <h3 className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#0d2329]">
            <Sprout className="h-4 w-4 text-[#16a34a]" />
            <span>Estimated Requirements &amp; Cost</span>
          </h3>
          <span className="text-[10.5px] font-medium text-[#5e777c]">
            Illustrative estimate only
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 items-center gap-3 sm:grid-cols-5">
          <div className="flex items-center gap-2">
            <Sprout className="h-4 w-4 shrink-0 text-[#16a34a]" />
            <div>
              <p className="text-[10.5px] text-[#5e777c]">Saplings</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">{target}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 shrink-0 text-[#15803d]" />
            <div>
              <p className="text-[10.5px] text-[#5e777c]">Tree Guards</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">{target}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 shrink-0 text-[#92400e]" />
            <div>
              <p className="text-[10.5px] text-[#5e777c]">Compost</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">
                ~{compostKg.toLocaleString()} kg
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 shrink-0 text-[#0284c7]" />
            <div>
              <p className="text-[10.5px] text-[#5e777c]">Water (initial)</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">
                ~{waterL.toLocaleString()} L
              </p>
            </div>
          </div>
          <div className="col-span-2 flex items-center gap-2 sm:col-span-1 sm:border-l sm:border-[#e2f0e6] sm:pl-3">
            <div>
              <p className="text-[10.5px] text-[#5e777c]">Estimated Cost</p>
              <p className="text-[13px] font-extrabold text-[#0d2329]">
                ₹{costMin.toLocaleString()} – ₹{costMax.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Disclaimer */}
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#526c70]">
        <Info className="h-3.5 w-3.5 shrink-0" />
        <span>
          Illustrative AI estimates only — confirm GIS land permissions, actual nursery inventory,
          and final prices locally before launching.
        </span>
      </p>
    </section>
  );
}
