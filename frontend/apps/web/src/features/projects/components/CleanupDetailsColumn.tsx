import { type ChangeEvent, useRef, useState } from 'react';
import {
  Calendar,
  Camera,
  ChevronDown,
  ClipboardList,
  Clock,
  Crosshair,
  MapPin,
  Recycle,
  Upload,
  X,
} from 'lucide-react';
import { CLEANUP_DURATION_OPTIONS } from '../data/cleanupPlannerData';

interface CleanupDetailsColumnProps {
  title: string;
  onTitleChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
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
  onOpenLivePhoto: () => void;
  livePhotoCount: number;
  errors: { title?: string; description?: string; location?: string };
}

/**
 * Left column for the AI Cleanup Planner:
 * Editable form with character counter, location detection, date/time duration picker,
 * image upload/preview/remove, and Live Site Photo (Camera / QR Sync) trigger.
 */
export default function CleanupDetailsColumn({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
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
  onOpenLivePhoto,
  livePhotoCount,
  errors,
}: CleanupDetailsColumnProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [customSchedule, setCustomSchedule] = useState(false);
  const [customDate, setCustomDate] = useState('2027-01-10');
  const [startTime, setStartTime] = useState('07:30');
  const [endTime, setEndTime] = useState('11:30');

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onImageChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const formatTime12 = (t: string) => {
    const [hStr, m] = t.split(':');
    const h = Number(hStr);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hr = h % 12 === 0 ? 12 : h % 12;
    return `${hr}:${m} ${suffix}`;
  };

  const applyCustomDuration = (d: string, st: string, et: string) => {
    if (!d) return;
    const formattedDate = new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    onDurationChange(`${formattedDate} • ${formatTime12(st)} – ${formatTime12(et)}`);
  };

  return (
    <section className="rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2),0_2px_8px_rgba(10,62,36,0.05)] sm:p-5">
      <div className="flex items-center gap-2.5 border-b border-[#dfeee4] pb-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
          <ClipboardList className="h-5 w-5" strokeWidth={2.6} />
        </span>
        <h2 className="text-[17px] font-extrabold text-[#0c2620]">Project Details</h2>
      </div>

      <div className="mt-4 space-y-3.5">
        {/* Project Title */}
        <div>
          <label htmlFor="cp-title" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Title <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <Recycle className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#15803d]" />
            <input
              id="cp-title"
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Yamuna Lake Cleanup Drive"
              className={`h-10 w-full rounded-xl border bg-[#f9fcfa] pl-9 pr-3 text-[13px] font-semibold text-[#0d2329] focus:bg-white focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-[#ef4444] focus:ring-[#ef4444]/20'
                  : 'border-[#c6dbce] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
              }`}
            />
          </div>
          {errors.title && (
            <p className="mt-1 text-[11px] font-semibold text-[#dc2626]">{errors.title}</p>
          )}
        </div>

        {/* Project Description with Character Counter */}
        <div>
          <label htmlFor="cp-desc" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Description <span className="text-[#dc2626]">*</span>
          </label>
          <textarea
            id="cp-desc"
            rows={4}
            maxLength={500}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Describe the cleanup area, waste goals and volunteer focus..."
            className={`w-full resize-none rounded-xl border bg-[#f9fcfa] p-3 text-[12.5px] leading-relaxed text-[#1d393e] focus:bg-white focus:outline-none focus:ring-2 ${
              errors.description
                ? 'border-[#ef4444] focus:ring-[#ef4444]/20'
                : 'border-[#c6dbce] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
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

        {/* Project Category */}
        <div>
          <label htmlFor="cp-cat" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Project Category <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <Recycle className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#15803d]" />
            <select
              id="cp-cat"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="h-10 w-full appearance-none rounded-xl border border-[#c6dbce] bg-[#f9fcfa] pl-9 pr-9 text-[13px] font-semibold text-[#0d2329] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
            >
              <option value="Cleanup Drive">Cleanup Drive</option>
              <option value="Lake Cleanup">Lake Cleanup</option>
              <option value="Riverfront Drive">Riverfront Drive</option>
              <option value="Park & Street Cleanup">Park &amp; Street Cleanup</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#476065]" />
          </div>
        </div>

        {/* Location with Detect Control */}
        <div>
          <label htmlFor="cp-loc" className="mb-1 block text-[12.5px] font-bold text-[#0d2329]">
            Location <span className="text-[#dc2626]">*</span>
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16a34a]" />
            <input
              id="cp-loc"
              type="text"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="Yamuna Lake, Delhi"
              className={`h-10 w-full rounded-xl border bg-[#f9fcfa] pl-9 pr-10 text-[13px] font-semibold text-[#0d2329] focus:bg-white focus:outline-none focus:ring-2 ${
                errors.location
                  ? 'border-[#ef4444] focus:ring-[#ef4444]/20'
                  : 'border-[#c6dbce] focus:border-[#1c8a3d] focus:ring-[#2da426]/20'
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
          {errors.location && (
            <p className="mt-1 text-[11px] font-semibold text-[#dc2626]">{errors.location}</p>
          )}
        </div>

        {/* Project Duration (Presets + Custom Date & Time Picker) */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="cp-dur" className="text-[12.5px] font-bold text-[#0d2329]">
              Project Duration <span className="text-[#dc2626]">*</span>
            </label>
            <button
              type="button"
              onClick={() => setCustomSchedule((v) => !v)}
              className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0e6b35] hover:underline"
            >
              <Clock className="h-3 w-3" />
              <span>{customSchedule ? 'Presets' : 'Pick date & time'}</span>
            </button>
          </div>

          {!customSchedule ? (
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#15803d]" />
              <select
                id="cp-dur"
                value={duration}
                onChange={(e) => onDurationChange(e.target.value)}
                className="h-10 w-full appearance-none rounded-xl border border-[#c6dbce] bg-[#f9fcfa] pl-9 pr-8 text-[12px] font-semibold text-[#0d2329] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
              >
                {!CLEANUP_DURATION_OPTIONS.includes(duration) && (
                  <option value={duration}>{duration}</option>
                )}
                {CLEANUP_DURATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#476065]" />
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border border-[#c6dbce] bg-[#f4fbf6] p-2.5">
              <input
                type="date"
                aria-label="Cleanup date"
                value={customDate}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  applyCustomDuration(e.target.value, startTime, endTime);
                }}
                className="h-9 w-full rounded-lg border border-[#c6dbce] bg-white px-2.5 text-[12px] font-semibold text-[#0d2329]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  aria-label="Start time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    applyCustomDuration(customDate, e.target.value, endTime);
                  }}
                  className="h-9 rounded-lg border border-[#c6dbce] bg-white px-2 text-[12px] font-semibold text-[#0d2329]"
                />
                <input
                  type="time"
                  aria-label="End time"
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    applyCustomDuration(customDate, startTime, e.target.value);
                  }}
                  className="h-9 rounded-lg border border-[#c6dbce] bg-white px-2 text-[12px] font-semibold text-[#0d2329]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Project Image + Live Site Photo (Camera / QR Sync) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[12.5px] font-bold text-[#0d2329]">Project Image</span>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#0e6b35] hover:underline"
            >
              <Upload className="h-3 w-3" />
              <span>Upload File</span>
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            className="hidden"
          />

          <div className="grid grid-cols-2 gap-2.5">
            {imagePreview ? (
              <div className="relative h-[88px] overflow-hidden rounded-xl border-[1.5px] border-[#b7dec4]">
                <img
                  src={imagePreview}
                  alt="Cleanup project preview"
                  className="h-full w-full object-cover"
                />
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
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-[88px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#9ad4ab] bg-[#f4fbf6] text-[11px] font-semibold text-[#355156] hover:border-[#16a34a]"
              >
                <Upload className="h-4 w-4 text-[#15803d]" />
                <span>Add Photo</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenLivePhoto}
              className="relative flex h-[88px] flex-col items-center justify-center gap-1 rounded-xl border-[1.5px] border-dashed border-[#8ccaa2] bg-[#f3fbf6] px-2 text-center transition-colors hover:border-[#16a34a] hover:bg-[#e5f8ea]"
            >
              {livePhotoCount > 0 && (
                <span className="absolute right-1.5 top-1.5 rounded-full bg-[#15803d] px-1.5 py-0.5 text-[9px] font-bold text-white">
                  {livePhotoCount}
                </span>
              )}
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dcfce7] text-[#0f5428] shadow-sm">
                <Camera className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <span className="text-[11px] font-extrabold leading-tight text-[#0d3b26]">
                Live Site Photo
              </span>
              <span className="text-[9.5px] font-medium text-[#557075]">
                (Camera / QR Sync)
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
