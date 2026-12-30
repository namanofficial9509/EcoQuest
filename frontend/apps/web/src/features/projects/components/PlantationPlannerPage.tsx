import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Info,
  Lightbulb,
  MapPin,
  Rocket,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import ProjectTopHeader from './ProjectTopHeader';
import PlantationDetailsColumn from './PlantationDetailsColumn';
import PlantationAICenter from './PlantationAICenter';
import PlantationRightRail from './PlantationRightRail';
import {
  PLANTATION_SITES,
  PROJECT_DURATION_OPTIONS,
  TARGET_UNITS,
  TREE_SPECIES,
  type PlantationSite,
  type SaplingSupplier,
  type TreeSpeciesOption,
} from '../data/plantationPlannerData';
import type { AISuggestionItem } from '../data/projectTypesData';

interface RouteLocationState {
  aiPreset?: AISuggestionItem;
}

/**
 * Full-width AI Plantation Planner (/app/projects/new/plantation).
 * Completely hides the left dashboard sidebar and presents a 3-column
 * planning workspace with live AI Summary and project review modal.
 */
export default function PlantationPlannerPage() {
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const aiPreset = (routerLocation.state as RouteLocationState | null)?.aiPreset;

  const [searchQuery, setSearchQuery] = useState('');
  const [title, setTitle] = useState(
    aiPreset?.title || 'Plant 100 Trees in Punjabi Bagh'
  );
  const [description, setDescription] = useState(
    aiPreset?.reason ||
      'A community plantation drive to plant 100 native trees in Punjabi Bagh to improve green cover and air quality.'
  );
  const [target, setTarget] = useState(100);
  const [unit, setUnit] = useState<(typeof TARGET_UNITS)[number]>('Trees');
  const [category, setCategory] = useState('Plantation');
  const [locationText, setLocationText] = useState(
    aiPreset?.location || 'Punjabi Bagh, Delhi'
  );
  const [duration, setDuration] = useState(PROJECT_DURATION_OPTIONS[0]);
  const [imagePreview, setImagePreview] = useState('/images/opp-tree-plantation.jpg');

  const [selectedSite, setSelectedSite] = useState<PlantationSite>(PLANTATION_SITES[0]);
  const [selectedSpecies, setSelectedSpecies] = useState<TreeSpeciesOption>(TREE_SPECIES[0]);
  const [regenerating, setRegenerating] = useState(false);

  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    location?: string;
  }>({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const regenTimerRef = useRef<number | null>(null);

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

  const costMin = useMemo(
    () => Math.round(target * selectedSpecies.costMinPerUnit),
    [target, selectedSpecies]
  );
  const costMax = useMemo(
    () => Math.round(target * selectedSpecies.costMaxPerUnit),
    [target, selectedSpecies]
  );

  const handleRegenerate = () => {
    if (regenerating) return;
    setRegenerating(true);
    if (regenTimerRef.current) window.clearTimeout(regenTimerRef.current);
    regenTimerRef.current = window.setTimeout(() => {
      const nextSiteIdx =
        (PLANTATION_SITES.findIndex((s) => s.id === selectedSite.id) + 1) %
        PLANTATION_SITES.length;
      const nextSpeciesIdx =
        (TREE_SPECIES.findIndex((sp) => sp.id === selectedSpecies.id) + 1) %
        TREE_SPECIES.length;
      const nextSite = PLANTATION_SITES[nextSiteIdx];
      const nextSpecies = TREE_SPECIES[nextSpeciesIdx];
      setSelectedSite(nextSite);
      setSelectedSpecies(nextSpecies);
      setRegenerating(false);
      showToast(
        `AI demo plan updated: ${nextSpecies.commonName} at ${nextSite.name} (~${nextSite.suitability}% suitability).`
      );
    }, 550);
  };

  const handleDetectLocation = () => {
    setLocationText('Punjabi Bagh, Delhi');
    setErrors((prev) => ({ ...prev, location: undefined }));
    showToast('Sample demo location applied: Punjabi Bagh, Delhi.');
  };

  const handleSupplierAction = (supplier: SaplingSupplier) => {
    showToast(
      `Demo inquiry queued for ${supplier.name} (₹${supplier.samplePrice}/sapling sample price — verify stock locally).`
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
      nextErrors.location = 'Specify a plantation location.';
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
    showToast('Project draft created in demo mode! No backend data was written.');
  };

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

      {/* Full-Width Scenic Banner */}
      <section className="relative overflow-hidden border-b border-[#d6ebdd] bg-[#e6f7ee]">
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
              'linear-gradient(90deg, rgba(245, 252, 248, 0.96) 0%, rgba(235, 249, 241, 0.88) 46%, rgba(212, 240, 224, 0.25) 75%, rgba(210, 240, 224, 0.05) 100%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1480px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/app/projects/new')}
              aria-label="Back to project type selection"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#cce5d4] bg-white/90 text-[#0c2620] shadow-sm transition-colors hover:bg-[#e5f8ea]"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
            </button>
            <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[34px]">
              Create Plantation Project
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6c30] px-3.5 py-1 text-[12px] font-extrabold text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5 fill-[#bef264] text-[#bef264]" />
              AI-Powered
            </span>
          </div>
          <p className="mt-1.5 max-w-[660px] text-[13.5px] font-medium text-[#214537] sm:pl-[52px] sm:text-[15px]">
            Plan, design and launch a tree plantation initiative with AI assistance — all in one
            place.
          </p>
        </div>
      </section>

      {/* Main 3-Column Planning Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
          {/* Left: Project Details */}
          <div className="xl:col-span-3">
            <PlantationDetailsColumn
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
              target={target}
              onTargetChange={setTarget}
              unit={unit}
              onUnitChange={setUnit}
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
              errors={errors}
            />
          </div>

          {/* Center: AI Plantation Planner */}
          <div className="xl:col-span-6">
            <PlantationAICenter
              selectedSite={selectedSite}
              onSelectSite={setSelectedSite}
              selectedSpecies={selectedSpecies}
              onSelectSpecies={setSelectedSpecies}
              target={target}
              unit={unit}
              regenerating={regenerating}
              onRegenerate={handleRegenerate}
              onMapNotice={() =>
                showToast(
                  'Illustrative map view shown. Live GIS boundary verification requires backend integration.'
                )
              }
            />
          </div>

          {/* Right: AI Assistant, Suppliers & Auto-Generated Tasks */}
          <div className="xl:col-span-3">
            <PlantationRightRail
              target={target}
              speciesName={selectedSpecies.commonName}
              onSupplierAction={handleSupplierAction}
              onViewAllSuppliers={() =>
                showToast(
                  'Showing sample Delhi NCR nurseries. Live supplier directory coming soon.'
                )
              }
            />
          </div>
        </div>
      </main>

      {/* Sticky Bottom Summary Bar */}
      <footer className="sticky bottom-0 z-20 border-t-[1.5px] border-[#b4dcc2] bg-white/95 shadow-[0_-10px_30px_-10px_rgba(9,64,34,0.18)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1480px] flex-col items-stretch justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-start gap-2.5 sm:items-center">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fef9c3] text-[#ca8a04]">
              <Lightbulb className="h-[18px] w-[18px] fill-[#fde047]" strokeWidth={2.4} />
            </span>
            <p className="text-[12.5px] leading-snug text-[#1c373d] sm:text-[13.5px]">
              <span className="font-extrabold text-[#0c2620]">AI Summary</span>
              <span className="mx-2 text-[#cbd5e1]">|</span>
              Plant{' '}
              <strong className="font-extrabold text-[#0c2620]">
                {target} {selectedSpecies.commonName} {unit.toLowerCase()}
              </strong>{' '}
              at{' '}
              <strong className="font-extrabold text-[#0c2620]">
                {selectedSite.name}, {selectedSite.areaLabel}
              </strong>{' '}
              with ~{selectedSite.suitability}% illustrative suitability. Estimated cost{' '}
              <strong className="font-extrabold text-[#0f6c30]">
                ₹{costMin.toLocaleString()} – ₹{costMax.toLocaleString()}
              </strong>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={handleValidateAndReview}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#127a34] to-[#0b5e27] px-7 text-[14px] font-extrabold text-white shadow-[0_12px_24px_-10px_rgba(12,94,39,0.55)] transition-all hover:-translate-y-0.5 hover:from-[#0f6b2d] hover:to-[#084c1f] active:translate-y-0"
          >
            <Rocket className="h-4 w-4" strokeWidth={2.4} />
            <span>Create Project</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </footer>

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
              aria-labelledby="review-modal-title"
              className="relative z-10 max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-[28px] border border-white bg-white p-6 shadow-2xl"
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
                    id="review-modal-title"
                    className="mt-4 text-[22px] font-extrabold text-[#0c2620]"
                  >
                    Draft Ready to Launch!
                  </h2>
                  <p className="mx-auto mt-2 max-w-[420px] text-[13.5px] leading-relaxed text-[#425e63]">
                    Your plantation plan <strong className="text-[#0c2620]">{title}</strong> has
                    been prepared in frontend demo mode. No database changes were made yet.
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
                      <Sprout className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                    <div>
                      <h2
                        id="review-modal-title"
                        className="text-[20px] font-extrabold text-[#0c2620]"
                      >
                        Review Plantation Project
                      </h2>
                      <p className="text-[12px] text-[#526c70]">
                        Verify your demo plan before saving the draft.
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
                    <div className="grid grid-cols-2 gap-2.5 border-t border-[#e0efe5] pt-3 text-[12px]">
                      <p className="flex items-center gap-1.5 font-semibold text-[#1d393e]">
                        <Sprout className="h-3.5 w-3.5 text-[#16a34a]" />
                        {target} {selectedSpecies.commonName} {unit}
                      </p>
                      <p className="flex items-center gap-1.5 font-semibold text-[#1d393e]">
                        <MapPin className="h-3.5 w-3.5 text-[#16a34a]" />
                        {selectedSite.name} ({locationText})
                      </p>
                      <p className="flex items-center gap-1.5 font-semibold text-[#1d393e]">
                        <Calendar className="h-3.5 w-3.5 text-[#15803d]" />
                        {duration}
                      </p>
                      <p className="font-extrabold text-[#0f6c30]">
                        Est. ₹{costMin.toLocaleString()} – ₹{costMax.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 flex items-start gap-1.5 text-[11.5px] text-[#526c70]">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Frontend demo mode: site suitability, supplier prices, and budgets are
                      illustrative estimates, not verified GIS records or confirmed quotes.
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
            className="fixed bottom-[76px] right-5 z-50 max-w-[360px] rounded-2xl border border-[#86efac] bg-[#073c22] px-4 py-3 text-[12.5px] font-semibold text-white shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
