import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Coins,
  Info,
  Lightbulb,
  MapPin,
  QrCode,
  Recycle,
  Rocket,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import ProjectTopHeader from './ProjectTopHeader';
import CleanupDetailsColumn from './CleanupDetailsColumn';
import CleanupAICenter from './CleanupAICenter';
import CleanupRightRail from './CleanupRightRail';
import {
  CLEANUP_DURATION_OPTIONS,
  CLEANUP_ZONES,
  type CleanupPartner,
  type CleanupZone,
} from '../data/cleanupPlannerData';
import type { AISuggestionItem } from '../data/projectTypesData';

interface RouteLocationState {
  aiPreset?: AISuggestionItem;
}

/**
 * Full-width AI Cleanup Planner (/app/projects/new/cleanup).
 * Completely hides the dashboard left sidebar, reuses ProjectTopHeader,
 * and matches the clear card-boundary styling of the Plantation Planner.
 */
export default function CleanupPlannerPage() {
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const aiPreset = (routerLocation.state as RouteLocationState | null)?.aiPreset;

  const [searchQuery, setSearchQuery] = useState('');
  const [title, setTitle] = useState(
    aiPreset?.title || 'Yamuna Lake Cleanup Drive'
  );
  const [description, setDescription] = useState(
    aiPreset?.reason ||
      'A community cleanup drive to remove plastic and other waste from the surroundings of Yamuna Lake and raise awareness about keeping water bodies clean.'
  );
  const [category, setCategory] = useState('Cleanup Drive');
  const [locationText, setLocationText] = useState(
    aiPreset?.location || 'Yamuna Lake, Delhi'
  );
  const [duration, setDuration] = useState(CLEANUP_DURATION_OPTIONS[0]);
  const [imagePreview, setImagePreview] = useState('/images/opp-lake-cleanup.jpg');
  const [livePhotos, setLivePhotos] = useState<string[]>([]);

  const [selectedZone, setSelectedZone] = useState<CleanupZone>(CLEANUP_ZONES[0]);
  const [regenerating, setRegenerating] = useState(false);

  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    location?: string;
  }>({});
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [liveTab, setLiveTab] = useState<'camera' | 'qr'>('camera');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const regenTimerRef = useRef<number | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (regenTimerRef.current) window.clearTimeout(regenTimerRef.current);
    };
  }, []);

  const handleRegenerate = () => {
    if (regenerating) return;
    setRegenerating(true);
    if (regenTimerRef.current) window.clearTimeout(regenTimerRef.current);
    regenTimerRef.current = window.setTimeout(() => {
      const nextIdx =
        (CLEANUP_ZONES.findIndex((z) => z.id === selectedZone.id) + 1) %
        CLEANUP_ZONES.length;
      const nextZone = CLEANUP_ZONES[nextIdx];
      setSelectedZone(nextZone);
      setRegenerating(false);
      showToast(
        `AI demo plan updated: ${nextZone.shortLabel} (${nextZone.priority}, ~${nextZone.estWasteKg} kg est. waste).`
      );
    }, 550);
  };

  const handleDetectLocation = () => {
    setLocationText('Yamuna Lake, Delhi');
    setErrors((prev) => ({ ...prev, location: undefined }));
    showToast('Sample demo location applied: Yamuna Lake, Delhi.');
  };

  const handleLiveCapture = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLivePhotos((prev) => [reader.result as string, ...prev]);
        setImagePreview(reader.result);
        showToast('Live site photo attached to your project draft.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateQRSync = () => {
    setLivePhotos((prev) => ['/images/opp-lake-cleanup.jpg', ...prev]);
    setImagePreview('/images/opp-lake-cleanup.jpg');
    setLiveModalOpen(false);
    showToast('Demo QR Sync complete: 1 sample site photo synced.');
  };

  const handlePartnerContact = (partner: CleanupPartner) => {
    showToast(
      `Demo outreach queued for ${partner.name} (illustrative partner listing — confirm availability).`
    );
  };

  const handleValidateAndReview = () => {
    const nextErrors: { title?: string; description?: string; location?: string } = {};
    if (!title.trim() || title.trim().length < 5) {
      nextErrors.title = 'Enter a project title (at least 5 characters).';
    }
    if (!description.trim() || description.trim().length < 15) {
      nextErrors.description = 'Add a brief description (at least 15 characters).';
    }
    if (!locationText.trim()) {
      nextErrors.location = 'Specify a cleanup location.';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      showToast('Please fix the highlighted Project Details fields before continuing.');
      return;
    }

    setDraftSaved(false);
    setReviewOpen(true);
  };

  const handleConfirmDraft = () => {
    setDraftSaved(true);
    showToast('Cleanup drive draft saved in demo mode! No backend data was written.');
  };

  const recKg = Math.round((selectedZone.estWasteKg * selectedZone.recyclablePct) / 100);
  const orgKg = Math.round((selectedZone.estWasteKg * selectedZone.organicPct) / 100);
  const nonRecKg = selectedZone.estWasteKg - recKg - orgKg;

  return (
    <div
      className="flex min-h-screen w-full flex-col"
      style={{
        background:
          'linear-gradient(180deg, #dff2e7 0%, #e6f5ed 48%, #dcefe5 100%)',
      }}
    >
      {/* Compact Full-Width Top Header (NO left sidebar) */}
      <ProjectTopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Full-Width Scenic Cleanup Banner */}
      <section className="relative overflow-hidden border-b border-[#b9dfc7] bg-[#e6f7ee]">
        <img
          src="/images/green-movement-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(244, 252, 248, 0.96) 0%, rgba(232, 248, 240, 0.92) 44%, rgba(206, 238, 222, 0.34) 70%, rgba(190, 232, 212, 0.06) 100%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1480px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/app/projects/new')}
              aria-label="Back to project type selection"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#b7dec4] bg-white/95 text-[#0c2620] shadow-sm transition-colors hover:bg-[#e5f8ea]"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.7} />
            </button>
            <h1 className="flex flex-wrap items-center gap-2.5 text-[25px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[34px]">
              <span>Create Cleanup Drive Project</span>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#22c55e] to-[#15803d] text-white shadow-sm">
                <Recycle className="h-6 w-6" strokeWidth={2.6} />
              </span>
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6c30] px-3.5 py-1.5 text-[12px] font-extrabold text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5 fill-[#bef264] text-[#bef264]" />
              AI-Powered
            </span>
          </div>
          <p className="mt-1.5 max-w-[680px] text-[13.5px] font-medium text-[#214537] sm:pl-[52px] sm:text-[15px]">
            Plan, organize and launch a cleanup drive with AI assistance — find hotspots, estimate
            resources and engage volunteers.
          </p>
        </div>
      </section>

      {/* Main 3-Column Planning Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
          {/* Left: Project Details */}
          <div className="xl:col-span-3">
            <CleanupDetailsColumn
              title={title}
              onTitleChange={(v) => {
                setTitle(v);
                if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
              }}
              description={description}
              onDescriptionChange={(v) => {
                setDescription(v);
                if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
              }}
              category={category}
              onCategoryChange={setCategory}
              location={locationText}
              onLocationChange={(v) => {
                setLocationText(v);
                if (errors.location) setErrors((p) => ({ ...p, location: undefined }));
              }}
              onDetectLocation={handleDetectLocation}
              duration={duration}
              onDurationChange={setDuration}
              imagePreview={imagePreview}
              onImageChange={setImagePreview}
              onImageRemove={() => setImagePreview('')}
              onOpenLivePhoto={() => {
                setLiveTab('camera');
                setLiveModalOpen(true);
              }}
              livePhotoCount={livePhotos.length}
              errors={errors}
            />
          </div>

          {/* Center: AI Cleanup Planner */}
          <div className="xl:col-span-6">
            <CleanupAICenter
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              regenerating={regenerating}
              onRegenerate={handleRegenerate}
              onMapNotice={() =>
                showToast(
                  'Illustrative hotspot map shown. Live GIS & satellite waste scans require backend integration.'
                )
              }
            />
          </div>

          {/* Right: AI Assistant, Partners & Auto-Generated Tasks */}
          <div className="xl:col-span-3">
            <CleanupRightRail
              onPartnerContact={handlePartnerContact}
              onViewAllPartners={() =>
                showToast('Showing illustrative sample partners. Verified directory coming soon.')
              }
            />
          </div>
        </div>
      </main>

      {/* Sticky Bottom Summary Bar — Single crisp row on desktop */}
      <footer className="sticky bottom-0 z-20 border-t-[1.5px] border-[#b4dcc2] bg-white/95 shadow-[0_-10px_30px_-10px_rgba(9,64,34,0.18)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1480px] flex-col items-stretch justify-between gap-2.5 px-4 py-2.5 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fef08a] text-[#a16207] shadow-sm">
              <Lightbulb className="h-5 w-5 fill-[#facc15]" strokeWidth={2.5} />
            </span>
            <p className="truncate text-[12.5px] leading-snug text-[#1c373d] xl:text-[13px]">
              <span className="font-extrabold text-[#0c2620]">AI Summary</span>
              <span className="mx-2 text-[#cbd5e1]">|</span>
              Cleanup at{' '}
              <strong className="font-extrabold text-[#0c2620]">
                Yamuna Lake ({selectedZone.shortLabel})
              </strong>{' '}
              &bull; ~{selectedZone.volunteersRange} volunteers, ~{selectedZone.estWasteKg} kg waste,{' '}
              <strong className="font-extrabold text-[#0f6c30]">
                ₹{selectedZone.costMin.toLocaleString()}–₹{selectedZone.costMax.toLocaleString()}
              </strong>
              .
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 lg:flex-nowrap">
            <span className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border-[1.5px] border-[#f5c542] bg-[#fef9c3] px-3.5 py-2 text-[11.5px] font-extrabold text-[#854d0e] shadow-sm">
              <Coins className="h-4 w-4 text-[#b45309]" strokeWidth={2.5} />
              <span>Initiator: +250 EP &bull; Contributors: +40–150 EP</span>
            </span>

            <button
              type="button"
              onClick={handleValidateAndReview}
              className="inline-flex h-11 shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#127a34] to-[#0b5e27] px-6 text-[14px] font-extrabold text-white shadow-[0_12px_24px_-10px_rgba(12,94,39,0.55)] transition-all hover:-translate-y-0.5 hover:from-[#0f6b2d] hover:to-[#084c1f] active:translate-y-0"
            >
              <Rocket className="h-4 w-4" strokeWidth={2.5} />
              <span>Create Project</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.7} />
            </button>
          </div>
        </div>
      </footer>

      {/* Live Site Photo (Camera / QR Sync) Modal */}
      <AnimatePresence>
        {liveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLiveModalOpen(false)}
              className="fixed inset-0 bg-[#052314]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="live-photo-title"
              className="relative z-10 w-full max-w-[460px] rounded-[26px] border border-white bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLiveModalOpen(false)}
                aria-label="Close live site photo modal"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f8f4] text-[#355156] hover:bg-[#e1efe7]"
              >
                <X className="h-4 w-4" />
              </button>

              <h2 id="live-photo-title" className="text-[19px] font-extrabold text-[#0c2620]">
                Live Site Photo
              </h2>
              <p className="mt-0.5 text-[12px] text-[#526c70]">
                Capture current site conditions or sync from your phone (demo mode).
              </p>

              {/* Mode Tabs */}
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#eef7f1] p-1">
                <button
                  type="button"
                  onClick={() => setLiveTab('camera')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold transition-colors ${
                    liveTab === 'camera'
                      ? 'bg-white text-[#0f6c30] shadow-sm'
                      : 'text-[#476065] hover:text-[#0c2620]'
                  }`}
                >
                  <Camera className="h-4 w-4" />
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLiveTab('qr')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12.5px] font-bold transition-colors ${
                    liveTab === 'qr'
                      ? 'bg-white text-[#0f6c30] shadow-sm'
                      : 'text-[#476065] hover:text-[#0c2620]'
                  }`}
                >
                  <QrCode className="h-4 w-4" />
                  <span>QR Sync</span>
                </button>
              </div>

              {liveTab === 'camera' ? (
                <div className="mt-4 space-y-3 text-center">
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleLiveCapture}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#a7d6b8] bg-[#f4fbf6] px-4 py-8">
                    <Camera className="h-10 w-10 text-[#15803d]" />
                    <p className="mt-2 text-[13px] font-bold text-[#0c2620]">
                      Use Device Camera or Select Photo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#526c70]">
                      Opens native mobile camera where supported, or file picker on desktop.
                    </p>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#127a34] px-5 py-2 text-[12.5px] font-bold text-white hover:bg-[#0c5624]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Capture / Choose Photo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#cde5d4] bg-[#f7fcf9] p-5 text-center">
                  {/* Illustrative SVG QR Pattern */}
                  <div className="flex h-36 w-36 items-center justify-center rounded-2xl border-[1.5px] border-[#9fd4b2] bg-white p-3 shadow-sm">
                    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                      <rect x="6" y="6" width="28" height="28" rx="4" fill="#0c2620" />
                      <rect x="12" y="12" width="16" height="16" rx="2" fill="#ffffff" />
                      <rect x="16" y="16" width="8" height="8" rx="1" fill="#15803d" />
                      <rect x="66" y="6" width="28" height="28" rx="4" fill="#0c2620" />
                      <rect x="72" y="12" width="16" height="16" rx="2" fill="#ffffff" />
                      <rect x="76" y="16" width="8" height="8" rx="1" fill="#15803d" />
                      <rect x="6" y="66" width="28" height="28" rx="4" fill="#0c2620" />
                      <rect x="12" y="72" width="16" height="16" rx="2" fill="#ffffff" />
                      <rect x="16" y="76" width="8" height="8" rx="1" fill="#15803d" />
                      <rect x="44" y="10" width="8" height="8" fill="#0c2620" />
                      <rect x="44" y="26" width="8" height="8" fill="#15803d" />
                      <rect x="12" y="44" width="12" height="8" fill="#0c2620" />
                      <rect x="36" y="44" width="18" height="8" fill="#15803d" />
                      <rect x="62" y="44" width="10" height="8" fill="#0c2620" />
                      <rect x="80" y="44" width="12" height="8" fill="#0c2620" />
                      <rect x="44" y="62" width="8" height="12" fill="#0c2620" />
                      <rect x="60" y="66" width="12" height="10" fill="#15803d" />
                      <rect x="78" y="64" width="14" height="12" fill="#0c2620" />
                      <rect x="48" y="82" width="16" height="10" fill="#0c2620" />
                      <rect x="72" y="84" width="18" height="8" fill="#15803d" />
                    </svg>
                  </div>
                  <p className="mt-3 text-[12.5px] font-bold text-[#0c2620]">
                    Illustrative QR Pairing Code
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#526c70]">
                    Backend mobile sync is not connected yet — click below to simulate syncing a
                    site photo.
                  </p>
                  <button
                    type="button"
                    onClick={handleSimulateQRSync}
                    className="mt-3 rounded-full bg-[#127a34] px-5 py-2 text-[12.5px] font-bold text-white hover:bg-[#0c5624]"
                  >
                    Simulate Photo Sync
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Project Review & Confirmation Modal */}
      <AnimatePresence>
        {reviewOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setReviewOpen(false)}
              className="fixed inset-0 bg-[#052314]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cleanup-review-title"
              className="relative z-10 max-h-[90vh] w-full max-w-[580px] overflow-y-auto rounded-[28px] border border-white bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                aria-label="Close review modal"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f8f4] text-[#355156] hover:bg-[#e1efe7]"
              >
                <X className="h-4 w-4" />
              </button>

              {draftSaved ? (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                    <CheckCircle2 className="h-8 w-8" strokeWidth={2.5} />
                  </div>
                  <h2
                    id="cleanup-review-title"
                    className="mt-4 text-[22px] font-extrabold text-[#0c2620]"
                  >
                    Cleanup Drive Draft Ready!
                  </h2>
                  <p className="mx-auto mt-2 max-w-[430px] text-[13.5px] leading-relaxed text-[#425e63]">
                    Your plan for <strong className="text-[#0c2620]">{title}</strong> has been
                    prepared in frontend demo mode. No database records were created.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setReviewOpen(false)}
                      className="h-10 rounded-full border border-[#cde5d4] bg-white px-5 text-[13px] font-bold text-[#14532d] hover:bg-[#f2fbf5]"
                    >
                      Continue Editing
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/app/home')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0f6c30] px-6 text-[13px] font-bold text-white hover:bg-[#094e22]"
                    >
                      <span>Back to Dashboard</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#15803d]">
                      <Recycle className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                    <div>
                      <h2
                        id="cleanup-review-title"
                        className="text-[20px] font-extrabold text-[#0c2620]"
                      >
                        Review Cleanup Drive Project
                      </h2>
                      <p className="text-[12px] text-[#526c70]">
                        Confirm your cleanup hotspot, waste plan, and rewards.
                      </p>
                    </div>
                  </div>

                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt={title}
                      className="mt-4 h-36 w-full rounded-2xl border border-[#dcebe2] object-cover"
                    />
                  )}

                  <div className="mt-4 space-y-2.5 rounded-2xl border border-[#dcebe2] bg-[#f7fcf9] p-4 text-[13px]">
                    <p className="text-[15.5px] font-extrabold text-[#0c2620]">{title}</p>
                    <p className="text-[#3e5c54]">{description}</p>
                    <div className="grid grid-cols-1 gap-2 border-t border-[#e0efe5] pt-3 text-[12px] sm:grid-cols-2">
                      <p className="flex items-center gap-1.5 font-semibold text-[#1d393e]">
                        <MapPin className="h-3.5 w-3.5 text-[#16a34a]" />
                        {selectedZone.shortLabel} ({locationText})
                      </p>
                      <p className="flex items-center gap-1.5 font-semibold text-[#1d393e]">
                        <Calendar className="h-3.5 w-3.5 text-[#15803d]" />
                        {duration}
                      </p>
                      <p className="flex items-center gap-1.5 font-semibold text-[#1d393e]">
                        <Trash2 className="h-3.5 w-3.5 text-[#15803d]" />
                        ~{selectedZone.estWasteKg} kg ({recKg} rec / {orgKg} org / {nonRecKg} other)
                      </p>
                      <p className="font-extrabold text-[#0f6c30]">
                        Est. ₹{selectedZone.costMin.toLocaleString()} – ₹
                        {selectedZone.costMax.toLocaleString()}
                      </p>
                    </div>
                    <p className="rounded-xl border border-[#fcd34d] bg-[#fef9c3] px-3 py-1.5 text-[11.5px] font-bold text-[#854d0e]">
                      Rewards (Demo): Initiator +250 EP &bull; Contributors +40–150 EP
                    </p>
                  </div>

                  <p className="mt-3 flex items-start gap-1.5 text-[11.5px] text-[#526c70]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Frontend demo mode: hotspot waste maps, partner listings, and costs are
                      illustrative estimates until connected to verified sources.
                    </span>
                  </p>

                  <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setReviewOpen(false)}
                      className="h-10 rounded-full border border-[#d3e2da] bg-white px-5 text-[13px] font-bold text-[#274247] hover:bg-[#f4f9f6]"
                    >
                      Edit Details
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmDraft}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#127a34] px-6 text-[13px] font-extrabold text-white hover:bg-[#0c5624]"
                    >
                      <Rocket className="h-4 w-4" />
                      <span>Confirm &amp; Save Draft</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Transient Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-[78px] right-5 z-50 max-w-[360px] rounded-2xl border border-[#86efac] bg-[#073c22] px-4 py-3 text-[12.5px] font-semibold text-white shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
