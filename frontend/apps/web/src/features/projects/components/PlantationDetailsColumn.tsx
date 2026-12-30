import { type ChangeEvent, useRef } from 'react';
import {
  Calendar,
  ChevronDown,
  ClipboardList,
  CloudUpload,
  Crosshair,
  Leaf,
  MapPin,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { PROJECT_DURATION_OPTIONS, TARGET_UNITS } from '../data/plantationPlannerData';

interface PlantationDetailsColumnProps {
  title: string;
  onTitleChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
  target: number;
  onTargetChange: (v: number) => void;
  unit: (typeof TARGET_UNITS)[number];
  onUnitChange: (v: (typeof TARGET_UNITS)[number]) => void;
  category: string;
  onCategoryChange: (v: string) => void;
  location: string;
  onLocationChange: (v: string) => void;
  onDetectLocation: () => void;
  duration: string;
  onDurationChange: (v: string) => void;
  imagePreview: string;
  onImageChange: (dataUrl: string) => void;
  onImageRemove: () => void;
  errors: { title?: string; description?: string; location?: string };
}

/**
 * Left column: editable Project Details form with character counter,
 * +/- target controls, unit selector, location detection, and image upload/preview/remove.
 */
export default function PlantationDetailsColumn({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  target,
  onTargetChange,
  unit,
  onUnitChange,
  category,
  onCategoryChange,
  location,
  onLocationChange,
  onDetectLocation,
  duration,
  onDurationChange,
  imagePreview,
  onImageChange,
  onImageRemove,
  errors,
}: PlantationDetailsColumnProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onImageChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <section className="rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2),0_2px_8px_rgba(10,62,36,0.05)] sm:p-5">
      <div className="flex items-center gap-2 border-b border-[#dfeee4] pb-3">
        <ClipboardList className="h-5 w-5 text-[#15803d]" strokeWidth={2.4} />
        <h2 className="text-[17px] font-extrabold text-[#0c2620]">Project Details</h2>
      </div>

      <div className="mt-4 space-y-3.5">
        {/* Project Title */}
        <div>
          <label htmlFor="pp-title" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Title <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <Leaf className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-[#22c55e] text-[#14532d]" />
            <input
              id="pp-title"
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Plant 100 Trees in Punjabi Bagh"
              className={`h-10 w-full rounded-xl border bg-[#f9fcfa] pl-9 pr-3 text-[13px] font-semibold text-[#0d2329] focus:bg-white focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-[#ef4444] focus:ring-[#ef4444]/20'
                  : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
              }`}
            />
          </div>
          {errors.title && <p className="mt-1 text-[11px] font-semibold text-[#dc2626]">{errors.title}</p>}
        </div>

        {/* Project Description with Character Counter */}
        <div>
          <label htmlFor="pp-desc" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Description <span className="text-[#dc2626]">*</span>
          </label>
          <textarea
            id="pp-desc"
            rows={4}
            maxLength={500}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Describe your plantation goal and community impact..."
            className={`w-full resize-none rounded-xl border bg-[#f9fcfa] p-3 text-[12.5px] leading-relaxed text-[#1d393e] focus:bg-white focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-[#ef4444] focus:ring-[#ef4444]/20'
                : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
            }`}
          />
          <div className="mt-0.5 flex items-center justify-between text-[11px]">
            {errors.description ? (
              <span className="font-semibold text-[#dc2626]">{errors.description}</span>
            ) : (
              <span />
            )}
            <span className="font-semibold text-[#5e777c]">{description.length} / 500</span>
          </div>
        </div>

        {/* Target Quantity with +/- & Unit Selector */}
        <div>
          <label htmlFor="pp-target" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Target <span className="text-[#dc2626]">*</span>
          </label>
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-center justify-between rounded-xl border border-[#d3e2da] bg-[#f9fcfa] px-2 py-1">
              <button
                type="button"
                aria-label="Decrease target quantity"
                onClick={() => onTargetChange(Math.max(5, target - 10))}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e6f5eb] text-[#14532d] hover:bg-[#ccf0d8]"
              >
                <Minus className="h-4 w-4" strokeWidth={2.5} />
              </button>
              <input
                id="pp-target"
                type="number"
                min={5}
                max={2000}
                value={target}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) onTargetChange(Math.max(5, Math.min(2000, val)));
                }}
                className="w-16 bg-transparent text-center text-[15px] font-extrabold text-[#0d2329] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase target quantity"
                onClick={() => onTargetChange(Math.min(2000, target + 10))}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e6f5eb] text-[#14532d] hover:bg-[#ccf0d8]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="relative">
              <select
                aria-label="Target unit"
                value={unit}
                onChange={(e) => onUnitChange(e.target.value as (typeof TARGET_UNITS)[number])}
                className="h-10 appearance-none rounded-xl border border-[#cdebd5] bg-[#e5f8ea] pl-3 pr-7 text-[12.5px] font-bold text-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/30"
              >
                {TARGET_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#14532d]" />
            </div>
          </div>
        </div>

        {/* Project Category */}
        <div>
          <label htmlFor="pp-cat" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Category <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <Leaf className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-[#22c55e] text-[#14532d]" />
            <select
              id="pp-cat"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-[#d3e2da] bg-[#f9fcfa] pl-9 pr-9 text-[13px] font-semibold text-[#0d2329] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
            >
              <option value="Plantation">Plantation</option>
              <option value="Urban Forestry">Urban Forestry</option>
              <option value="Campus Plantation">Campus Plantation</option>
              <option value="Miyawaki Forest">Miyawaki Forest</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#476065]" />
          </div>
        </div>

        {/* Location with Detect Control */}
        <div>
          <label htmlFor="pp-loc" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Location <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16a34a]" />
            <input
              id="pp-loc"
              type="text"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="Punjabi Bagh, Delhi"
              className={`h-10 w-full rounded-xl border bg-[#f9fcfa] pl-9 pr-10 text-[13px] font-semibold text-[#0d2329] focus:bg-white focus:outline-none focus:ring-2 ${
                errors.location
                  ? 'border-[#ef4444] focus:ring-[#ef4444]/20'
                  : 'border-[#d3e2da] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
              }`}
            />
            <button
              type="button"
              onClick={onDetectLocation}
              title="Detect sample location"
              aria-label="Detect sample location"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#15803d] hover:bg-[#e5f8ea]"
            >
              <Crosshair className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </div>
          {errors.location && <p className="mt-1 text-[11px] font-semibold text-[#dc2626]">{errors.location}</p>}
        </div>

        {/* Project Duration */}
        <div>
          <label htmlFor="pp-dur" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Duration <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#15803d]" />
            <select
              id="pp-dur"
              value={duration}
              onChange={(e) => onDurationChange(e.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-[#d3e2da] bg-[#f9fcfa] pl-9 pr-9 text-[12.5px] font-semibold text-[#0d2329] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
            >
              {PROJECT_DURATION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#476065]" />
          </div>
        </div>

        {/* Project Image Upload + Preview + Remove */}
        <div>
          <span className="mb-1.5 block text-[12.5px] font-bold text-[#0d2329]">Project Image</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleFile}
            className="hidden"
          />
          <div className="grid grid-cols-2 gap-2.5">
            {imagePreview ? (
              <div className="relative h-[86px] overflow-hidden rounded-xl border border-[#cdebd5]">
                <img src={imagePreview} alt="Project preview" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={onImageRemove}
                  aria-label="Remove project image"
                  className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-[#0d2329] shadow-sm hover:bg-[#fee2e2] hover:text-[#dc2626]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.6} />
                </button>
              </div>
            ) : (
              <div className="flex h-[86px] items-center justify-center rounded-xl border border-dashed border-[#cdebd5] bg-[#f7fbf9] text-[11px] font-medium text-[#5e777c]">
                No image
              </div>
            )}

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-[86px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#9ad4ab] bg-[#f3fbf6] px-2 text-center transition-colors hover:border-[#16a34a] hover:bg-[#e7f9ed]"
            >
              <CloudUpload className="h-5 w-5 text-[#15803d]" />
              <span className="text-[11.5px] font-bold text-[#0d3b26]">Upload Image</span>
              <span className="text-[9.5px] text-[#557075]">JPG, PNG (up to 5 MB)</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
