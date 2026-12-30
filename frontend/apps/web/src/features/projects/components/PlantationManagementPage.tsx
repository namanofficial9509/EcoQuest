import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  Sprout,
  X,
} from 'lucide-react';
import ProjectTopHeader from './ProjectTopHeader';
import ContributorRoster from './ContributorRoster';
import MilestoneProgress from './MilestoneProgress';
import LiveCameraProof, { type ProofGpsState } from './LiveCameraProof';
import SaplingDetectionCard from './SaplingDetectionCard';
import {
  INITIAL_CONTRIBUTORS,
  type ContributorFilter,
  type ContributorRecord,
} from '../data/plantationManagementData';

/**
 * Full-width standalone Plantation Project Management & Progress page
 * at /app/projects/manage/plantation.
 *
 * - NO left dashboard sidebar, NO blank reserved sidebar space, NO modal wrapper.
 * - Reuses compact ProjectTopHeader with logo, search, notifications & profile.
 * - Full two-column workspace: ContributorRoster (left) & Progress Logging (right).
 * - Report No-Show opens a confirmation dialog.
 * - Submitting progress marks it Pending Verification (never credits +200 EP directly).
 */
export default function PlantationManagementPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [contributors, setContributors] = useState<ContributorRecord[]>(INITIAL_CONTRIBUTORS);
  const [activeFilter, setActiveFilter] = useState<ContributorFilter>('all');

  const [completedTrees, setCompletedTrees] = useState(3);
  const [gps, setGps] = useState<ProofGpsState>({ status: 'idle' });
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [photoTimestamp, setPhotoTimestamp] = useState<string | null>(null);
  const [progressSubmitted, setProgressSubmitted] = useState(false);

  const [noShowTarget, setNoShowTarget] = useState<ContributorRecord | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<ContributorRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleConfirmWork = (contributor: ContributorRecord) => {
    setContributors((prev) =>
      prev.map((c) => (c.id === contributor.id ? { ...c, status: 'confirmed' } : c))
    );
    showToast(
      `Confirmed work for ${contributor.name} (+${contributor.rewardPoints} EP pending payout).`
    );
  };

  const handleConfirmNoShow = () => {
    if (!noShowTarget) return;
    const name = noShowTarget.name;
    setContributors((prev) =>
      prev.map((c) => (c.id === noShowTarget.id ? { ...c, status: 'no_show' } : c))
    );
    setNoShowTarget(null);
    showToast(`No-show report submitted for ${name} (demo mode).`);
  };

  const canSubmitProgress =
    !progressSubmitted && gps.status === 'verified' && Boolean(capturedPhoto);

  const handleLogProgress = () => {
    if (gps.status !== 'verified') {
      showToast('Verify on-site GPS proximity before logging remaining progress.');
      return;
    }
    if (!capturedPhoto) {
      showToast('Capture a live photo proof using Webcam or Snap on Phone first.');
      return;
    }
    setCompletedTrees(5);
    setProgressSubmitted(true);
    showToast('2 trees logged — Pending Verification! +200 EP unlocks after approval.');
  };

  const filteredContributors = searchQuery.trim()
    ? contributors.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          c.role.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : contributors;

  const pct = Math.min(100, Math.round((completedTrees / 5) * 100));

  return (
    <div
      className="flex min-h-screen w-full flex-col"
      style={{
        background: 'linear-gradient(180deg, #dff2e7 0%, #e6f5ed 48%, #dcefe5 100%)',
      }}
    >
      {/* Compact Full-Width Header — NO left sidebar */}
      <ProjectTopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Full-Width Scenic Forest Banner */}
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
              'linear-gradient(90deg, rgba(244, 252, 248, 0.96) 0%, rgba(232, 248, 240, 0.90) 48%, rgba(206, 238, 222, 0.30) 76%, rgba(190, 232, 212, 0.06) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1480px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <Link
            to="/app/quests"
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0f6c30] underline underline-offset-4 transition-colors hover:text-[#084c1f]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
            <span>Back to My Quests</span>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-[24px] font-black leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[32px] lg:text-[36px]">
              Manage Project: Plant 5 Trees in Your Local Area
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a7e3ba] bg-[#dcfce7] px-3.5 py-1 text-[12px] font-extrabold text-[#14532d] shadow-sm">
              <Sprout className="h-3.5 w-3.5 fill-[#4ade80] text-[#15803d]" />
              <span>Initiator View</span>
            </span>
          </div>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] font-semibold text-[#214537] sm:text-[15px]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-[#15803d]" strokeWidth={2.4} />
              Green Park Community, Delhi
            </span>
            <span className="text-[#64748b]">&bull;</span>
            <span>
              Progress:{' '}
              <strong className="font-extrabold text-[#0c2620]">
                {completedTrees}/5 Trees Completed ({pct}%)
              </strong>
            </span>
            {progressSubmitted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef9c3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#854d0e]">
                <Clock className="h-3 w-3" />
                Pending Verification
              </span>
            )}
          </p>
        </div>
      </section>

      {/* Main Full-Width Two-Column Management Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN — Contributor Roster & Work Verification */}
          <div className="lg:col-span-7">
            <ContributorRoster
              contributors={filteredContributors}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              onConfirmWork={handleConfirmWork}
              onReportNoShow={setNoShowTarget}
              onPreviewEvidence={setEvidencePreview}
            />
          </div>

          {/* RIGHT COLUMN — Log Remaining Plantation Progress */}
          <div className="lg:col-span-5">
            <section className="space-y-4 rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.18),0_2px_8px_rgba(10,62,36,0.05)] sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-[#e2efe6] pb-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
                  <Sprout className="h-6 w-6 fill-[#4ade80]" strokeWidth={2.3} />
                </span>
                <h2 className="text-[19px] font-extrabold leading-tight text-[#0c2620] sm:text-[21px]">
                  Log Remaining Plantation Progress
                </h2>
              </div>

              <MilestoneProgress
                completed={completedTrees}
                total={5}
                pendingVerification={progressSubmitted}
              />

              {progressSubmitted ? (
                <div className="rounded-2xl border border-[#b9e6c7] bg-[#eefaf1] p-5 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d] ring-4 ring-white">
                    <CheckCircle2 className="h-8 w-8" strokeWidth={2.5} />
                  </div>
                  <h3 className="mt-3 text-[19px] font-extrabold text-[#0c2620]">
                    Progress Pending Verification
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#3e5c54]">
                    Logged <strong>2 remaining trees</strong> with live photo evidence at{' '}
                    <strong>{photoTimestamp}</strong>. Your potential reward of{' '}
                    <strong className="text-[#0f6c30]">+200 EP</strong> will be credited only after
                    successful verification.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <Link
                      to="/app/quests"
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#127a34] px-6 text-[13px] font-extrabold text-white hover:bg-[#0c5624]"
                    >
                      <span>Back to My Quests</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <LiveCameraProof
                    capturedPhoto={capturedPhoto}
                    photoTimestamp={photoTimestamp}
                    gps={gps}
                    onGpsChange={setGps}
                    onPhotoCaptured={(dataUrl) => {
                      setCapturedPhoto(dataUrl);
                      setPhotoTimestamp(
                        new Date().toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      );
                      showToast('Live photo proof attached! AI estimate updated.');
                    }}
                    onRetake={() => {
                      setCapturedPhoto(null);
                      setPhotoTimestamp(null);
                    }}
                  />

                  <SaplingDetectionCard hasPhoto={Boolean(capturedPhoto)} />

                  <button
                    type="button"
                    onClick={handleLogProgress}
                    className={`group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15.5px] font-extrabold transition-all sm:text-[16px] ${
                      canSubmitProgress
                        ? 'bg-gradient-to-b from-[#178a35] to-[#0a5a24] text-white shadow-[0_14px_28px_-10px_rgba(12,94,39,0.55)] hover:-translate-y-0.5 hover:brightness-105'
                        : 'bg-gradient-to-b from-[#178a35]/85 to-[#0a5a24]/85 text-white/95 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span>Log 2 Trees &amp; Complete Quest</span>
                    <ArrowRight
                      className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={2.6}
                    />
                  </button>
                  <p className="text-center text-[11px] font-medium text-[#526c70]">
                    Frontend demo mode — +200 EP is credited only after verification approval, never
                    immediately on submission.
                  </p>
                </>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Confirmation Dialog ONLY for Report No-Show action */}
      <AnimatePresence>
        {noShowTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNoShowTarget(null)}
              className="fixed inset-0 bg-[#051d13]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              role="dialog"
              aria-modal="true"
              className="relative z-10 w-full max-w-[420px] rounded-[24px] border border-white bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setNoShowTarget(null)}
                aria-label="Close dialog"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f5f4] text-[#0d2329]"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fee2e2] text-[#dc2626]">
                <Flag className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-[19px] font-extrabold text-[#0c2620]">
                Report No-Show for {noShowTarget.name}?
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#4a656a]">
                This flags <strong>{noShowTarget.name}</strong> ({noShowTarget.role}) for review due
                to missing or unverified contribution proof. This action updates frontend demo state
                only.
              </p>
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setNoShowTarget(null)}
                  className="h-10 rounded-full border border-[#d3e2da] bg-white px-5 text-[13px] font-bold text-[#274247] hover:bg-[#f4f9f6]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmNoShow}
                  className="h-10 rounded-full bg-[#dc2626] px-5 text-[13px] font-extrabold text-white hover:bg-[#b91c1c]"
                >
                  Confirm Report
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Evidence Photo Lightbox */}
      <AnimatePresence>
        {evidencePreview && evidencePreview.evidenceImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEvidencePreview(null)}
              className="fixed inset-0 bg-[#051d13]/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-[560px] overflow-hidden rounded-[24px] bg-white p-4 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setEvidencePreview(null)}
                aria-label="Close evidence preview"
                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0d2329] shadow"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={evidencePreview.evidenceImage}
                alt={evidencePreview.evidenceAlt || evidencePreview.name}
                className="h-[320px] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 px-1">
                <p className="text-[15px] font-extrabold text-[#0c2620]">
                  {evidencePreview.name} &mdash; {evidencePreview.role}
                </p>
                <p className="text-[12.5px] font-medium text-[#3e5c54]">
                  {evidencePreview.summary} &bull; {evidencePreview.statusNote}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Transient Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-5 right-5 z-50 max-w-[360px] rounded-2xl border border-[#86efac] bg-[#073c22] px-4 py-3 text-[12.5px] font-semibold text-white shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
