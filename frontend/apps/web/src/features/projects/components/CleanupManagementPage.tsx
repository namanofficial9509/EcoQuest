import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  Recycle,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import ProjectTopHeader from './ProjectTopHeader';
import CleanupProgressCard from './CleanupProgressCard';
import EventDetailsCard from './EventDetailsCard';
import WasteCollectionForm from './WasteCollectionForm';
import CleanupPhotoCapture from './CleanupPhotoCapture';
import ContributionSummary from './ContributionSummary';
import type { ProofGpsState } from './LiveCameraProof';
import LiveCheckInModal from '../../dashboard/components/LiveCheckInModal';

interface CleanupRouteState {
  roleLabel?: string;
  checkedIn?: boolean;
  checkInTime?: string;
}

/**
 * Full-page standalone Yamuna Lake Cleanup Contribution Management screen
 * at /app/projects/manage/cleanup.
 *
 * - NO left dashboard sidebar, NO blank sidebar space, NO modal or backdrop.
 * - Matches Plant 5 Trees Management page's full-width two-column layout.
 * - Reuses untouched LiveCheckInModal only if user has not checked in yet.
 * - Credits +150 EP only after successful organizer verification.
 */
export default function CleanupManagementPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state as CleanupRouteState | null) ?? {};

  const [searchQuery, setSearchQuery] = useState('');
  const [roleLabel, setRoleLabel] = useState(routeState.roleLabel || 'Cleanup Volunteer');
  const [checkedIn, setCheckedIn] = useState(routeState.checkedIn ?? true);
  const [checkInTime, setCheckInTime] = useState(routeState.checkInTime || '9:30 AM');
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);

  // Editable waste collection state (defaulting to screenshot example: 6 + 4 + 2 = 12 kg)
  const [recyclableKg, setRecyclableKg] = useState(6);
  const [organicKg, setOrganicKg] = useState(4);
  const [nonRecyclableKg, setNonRecyclableKg] = useState(2);
  const [totalKg, setTotalKg] = useState(12);

  // Live proof & GPS state
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [gps, setGps] = useState<ProofGpsState>({ status: 'idle' });
  const [note, setNote] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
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

  const handleCategoryChange = (
    field: 'recyclable' | 'organic' | 'nonRecyclable',
    value: number
  ) => {
    const nextRec = field === 'recyclable' ? value : recyclableKg;
    const nextOrg = field === 'organic' ? value : organicKg;
    const nextNon = field === 'nonRecyclable' ? value : nonRecyclableKg;
    setRecyclableKg(nextRec);
    setOrganicKg(nextOrg);
    setNonRecyclableKg(nextNon);
    setTotalKg(Math.round((nextRec + nextOrg + nextNon) * 10) / 10);
  };

  const categorySum = Math.round((recyclableKg + organicKg + nonRecyclableKg) * 10) / 10;
  const totalsMatch = Math.abs(totalKg - categorySum) <= 0.05;
  const canSubmit =
    !submitted &&
    checkedIn &&
    totalKg > 0 &&
    totalsMatch &&
    Boolean(beforePhoto) &&
    Boolean(afterPhoto) &&
    gps.status === 'verified';

  const handleSubmit = () => {
    if (!checkedIn) {
      showToast('Please complete Live Check-In before submitting your contribution.');
      setCheckInModalOpen(true);
      return;
    }
    if (totalKg <= 0) {
      showToast('Enter the waste quantities collected before submitting.');
      return;
    }
    if (!totalsMatch) {
      showToast(`Total (${totalKg} kg) must match category sum (${categorySum} kg).`);
      return;
    }
    if (!beforePhoto || !afterPhoto) {
      showToast('Both Before and After cleanup photos are mandatory.');
      return;
    }
    if (gps.status !== 'verified') {
      showToast('Verify your on-site GPS location before submitting.');
      return;
    }

    setSubmittedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setSubmitted(true);
    showToast('Cleanup contribution submitted — Pending Verification! (+150 EP after approval)');
  };

  return (
    <div
      className="flex min-h-screen w-full flex-col"
      style={{
        background: 'linear-gradient(180deg, #dff2e7 0%, #e6f5ed 48%, #dcefe5 100%)',
      }}
    >
      {/* Compact Full-Width Top Header — NO left sidebar */}
      <ProjectTopHeader
        onBack={() => navigate('/app/quests')}
        backLabel="Back to My Quests"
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
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#22c55e] to-[#15803d] text-white shadow-sm">
              <Recycle className="h-6 w-6" strokeWidth={2.5} />
            </span>
            <h1 className="text-[24px] font-black leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[32px] lg:text-[36px]">
              Manage Project: Yamuna Lake Cleanup Drive
            </h1>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] font-semibold text-[#214537] sm:text-[14px]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-4 w-4 text-[#15803d]" strokeWidth={2.4} />
              Wazirabad, Delhi
            </span>
            <span className="text-[#64748b]">&bull;</span>
            <span>
              Your Role:{' '}
              <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[12px] font-extrabold text-[#14532d]">
                {roleLabel}
              </span>
            </span>
            <span className="text-[#64748b]">&bull;</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-[#15803d]" />
              Organizer: <strong className="text-[#0f7a34]">@RohanVerma</strong>
            </span>
            <span className="text-[#64748b]">&bull;</span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${
                checkedIn ? 'bg-[#dcfce7] text-[#14532d]' : 'bg-[#fef9c3] text-[#854d0e]'
              }`}
            >
              {checkedIn ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d]" />
              ) : (
                <Clock className="h-3.5 w-3.5 text-[#b45309]" />
              )}
              Check-In: {checkedIn ? 'Completed' : 'Pending'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${
                submitted ? 'bg-[#fef9c3] text-[#854d0e]' : 'bg-white/90 text-[#2a454a] ring-1 ring-[#cde4d5]'
              }`}
            >
              Contribution: {submitted ? 'Pending Verification' : 'Pending Submission'}
            </span>
          </div>
        </div>
      </section>

      {/* Main Full-Width Two-Column Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN — Event & Cleanup Progress */}
          <div className="space-y-4 lg:col-span-5">
            <CleanupProgressCard
              progressPct={submitted ? 100 : 60}
              checkedIn={checkedIn}
              submitted={submitted}
              onStartCheckIn={() => setCheckInModalOpen(true)}
            />

            <EventDetailsCard
              roleLabel={roleLabel}
              eventDate="31 Dec"
              checkInTime={checkInTime}
              checkedIn={checkedIn}
            />
          </div>

          {/* RIGHT COLUMN — Log Your Cleanup Contribution */}
          <div className="lg:col-span-7">
            <section className="space-y-5 rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.18),0_2px_8px_rgba(10,62,36,0.05)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2efe6] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
                    <Leaf className="h-5 w-5 fill-[#4ade80]" strokeWidth={2.3} />
                  </span>
                  <h2 className="text-[19px] font-extrabold leading-tight text-[#0c2620] sm:text-[21px]">
                    Log Your Cleanup Contribution
                  </h2>
                </div>

                {/* Golden Reward Card */}
                <div className="inline-flex items-center gap-2 rounded-2xl border-[1.5px] border-[#efbe40] bg-gradient-to-r from-[#ffeda6] via-[#ffe070] to-[#f8c842] px-4 py-2 shadow-sm">
                  <Trophy className="h-5 w-5 text-[#92400e]" strokeWidth={2.5} />
                  <div className="leading-tight">
                    <p className="text-[14.5px] font-black text-[#472c00]">+150 EcoPoints</p>
                    <p className="text-[9.5px] font-bold text-[#784900]">
                      Credited after organizer verification
                    </p>
                  </div>
                </div>
              </div>

              {submitted ? (
                <div className="rounded-3xl border border-[#b9e6c7] bg-[#eefaf1] p-6 text-center sm:p-8">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d] ring-4 ring-white">
                    <CheckCircle2 className="h-9 w-9" strokeWidth={2.5} />
                  </div>
                  <h3 className="mt-4 text-[22px] font-extrabold text-[#0c2620]">
                    Contribution Submitted!
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[480px] text-[13.5px] leading-relaxed text-[#3e5c54]">
                    Logged <strong>{totalKg} kg</strong> of waste collected ({recyclableKg} kg
                    recyclable, {organicKg} kg organic, {nonRecyclableKg} kg non-recyclable) with
                    Before &amp; After proof at <strong>{submittedAt}</strong>.
                  </p>
                  {note.trim() && (
                    <p className="mx-auto mt-3 max-w-[460px] rounded-xl border border-[#cde8d5] bg-white px-4 py-2 text-[12.5px] italic text-[#2a454a]">
                      &ldquo;{note.trim()}&rdquo;
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fcd34d] bg-[#fef9c3] px-4 py-1.5 text-[12px] font-extrabold text-[#854d0e]">
                      <Clock className="h-3.5 w-3.5 text-[#b45309]" />
                      Status: Pending Verification
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b9e6c7] bg-white px-4 py-1.5 text-[12px] font-bold text-[#14532d]">
                      <Trophy className="h-3.5 w-3.5 text-[#15803d]" />
                      +150 EP credited after approval
                    </span>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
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
                  {/* A. Waste Collection & Segregation */}
                  <WasteCollectionForm
                    totalKg={totalKg}
                    recyclableKg={recyclableKg}
                    organicKg={organicKg}
                    nonRecyclableKg={nonRecyclableKg}
                    onTotalChange={setTotalKg}
                    onCategoryChange={handleCategoryChange}
                  />

                  {/* B. Dual Live Contribution Proof (Before & After) */}
                  <CleanupPhotoCapture
                    beforePhoto={beforePhoto}
                    afterPhoto={afterPhoto}
                    gps={gps}
                    onGpsChange={setGps}
                    onBeforeCapture={(url) => {
                      setBeforePhoto(url);
                      showToast('Before Cleanup photo captured!');
                    }}
                    onAfterCapture={(url) => {
                      setAfterPhoto(url);
                      showToast('After Cleanup photo captured!');
                    }}
                  />

                  {/* C. Optional Contribution Note */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="cm-note"
                        className="text-[13px] font-extrabold text-[#0d2329]"
                      >
                        Contribution Note{' '}
                        <span className="font-medium text-[#526c70]">(Optional)</span>
                      </label>
                      <span className="text-[11px] font-semibold text-[#5e777c]">
                        {note.length} / 200
                      </span>
                    </div>
                    <textarea
                      id="cm-note"
                      rows={2}
                      maxLength={200}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Add a short note about your cleanup work (e.g., area covered, type of waste, team size)..."
                      className="w-full resize-none rounded-xl border-[1.5px] border-[#cde0d4] bg-[#f9fcfa] p-3 text-[13px] font-medium text-[#0d2329] placeholder:text-[#7c9498] focus:border-[#15803d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22c55e]/20"
                    />
                  </div>
                </>
              )}
            </section>
          </div>
        </div>

        {/* Bottom Submission Summary */}
        <ContributionSummary
          totalKg={totalKg}
          recyclableKg={recyclableKg}
          organicKg={organicKg}
          nonRecyclableKg={nonRecyclableKg}
          hasBeforePhoto={Boolean(beforePhoto)}
          hasAfterPhoto={Boolean(afterPhoto)}
          gps={gps}
          canSubmit={canSubmit}
          submitted={submitted}
          onSubmit={handleSubmit}
        />

        <p className="text-center text-[11.5px] font-medium text-[#4a656a]">
          Your contribution will be verified by the project team. EcoPoints (+150 EP) are credited
          only after successful organizer verification. Frontend demo mode — no backend connected.
        </p>
      </main>

      {/* Untouched LiveCheckInModal if user hasn't checked in yet */}
      <LiveCheckInModal
        open={checkInModalOpen}
        onClose={() => setCheckInModalOpen(false)}
        onCheckInConfirmed={({ role, distanceM, isDemoGps, timestamp }) => {
          setRoleLabel(role.title);
          setCheckedIn(true);
          setCheckInTime(timestamp);
          setGps({ status: 'verified', distanceM, isDemo: isDemoGps });
          setCheckInModalOpen(false);
          showToast(`Check-In completed as ${role.title} at ${timestamp}!`);
        }}
      />

      {/* Transient Toast */}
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
