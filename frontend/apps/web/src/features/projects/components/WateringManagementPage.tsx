import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  Heart,
  Image as ImageIcon,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sprout,
  Trophy,
  Users,
} from 'lucide-react';
import ProjectTopHeader from './ProjectTopHeader';
import LiveCameraProof, { type ProofGpsState } from './LiveCameraProof';

const PUNJABI_BAGH_COORDS = { lat: 28.6692, lng: 77.1317 };
const EXISTING_WATERED = 6;
const TOTAL_SAPLINGS = 8;
const REMAINING_MAX = TOTAL_SAPLINGS - EXISTING_WATERED; // 2
const EP_PER_SAPLING = 5;
const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_KEY = 'ecoquest_water8_mgmt_cooldown_until';

function readCooldown(): number {
  try {
    const val = Number(window.localStorage.getItem(COOLDOWN_KEY) || 0);
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function writeCooldown(ts: number) {
  try {
    window.localStorage.setItem(COOLDOWN_KEY, String(ts));
  } catch {
    // ignore private-mode storage errors
  }
}

/**
 * Full-page standalone Watering Contribution Management screen
 * at /app/projects/manage/watering.
 *
 * - NO left dashboard sidebar, NO blank reserved space, NO modal or backdrop.
 * - Matches Plant 5 Trees Management page's full-width two-column layout.
 * - Reuses ProjectTopHeader and LiveCameraProof (parameterized for Punjabi Bagh).
 * - Strictly caps watering quantity at remaining target (1 or 2 saplings) and reward
 *   at +5 EP per newly watered sapling (max +10 EP — never re-awards +40 EP).
 * - Enforces 24-hour cooldown and Pending Verification status.
 */
export default function WateringManagementPage() {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [quantity, setQuantity] = useState<number>(REMAINING_MAX);
  const [note, setNote] = useState('');
  const [gps, setGps] = useState<ProofGpsState>({ status: 'idle' });
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [photoTimestamp, setPhotoTimestamp] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number>(() => readCooldown());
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

  const inCooldown = cooldownUntil > Date.now();
  const remainingHours = inCooldown
    ? Math.max(1, Math.ceil((cooldownUntil - Date.now()) / (60 * 60 * 1000)))
    : 0;

  const displayedCompleted = submitted ? EXISTING_WATERED + quantity : EXISTING_WATERED;
  const displayedRemaining = Math.max(0, TOTAL_SAPLINGS - displayedCompleted);
  const eligiblePoints = Math.min(quantity * EP_PER_SAPLING, REMAINING_MAX * EP_PER_SAPLING); // Max +10 EP

  const canSubmit =
    !submitted &&
    !inCooldown &&
    quantity >= 1 &&
    quantity <= REMAINING_MAX &&
    gps.status === 'verified' &&
    Boolean(capturedPhoto);

  const handleSubmit = () => {
    if (inCooldown) {
      showToast(`Watering cooldown active (~${remainingHours}h remaining).`);
      return;
    }
    if (quantity < 1 || quantity > REMAINING_MAX) {
      showToast(`Select between 1 and ${REMAINING_MAX} saplings.`);
      return;
    }
    if (gps.status !== 'verified') {
      showToast('Verify on-site GPS location near Punjabi Bagh before submitting.');
      return;
    }
    if (!capturedPhoto) {
      showToast('Capture live watering photo proof first.');
      return;
    }

    const nextCooldown = Date.now() + COOLDOWN_MS;
    writeCooldown(nextCooldown);
    setCooldownUntil(nextCooldown);
    setSubmitted(true);
    showToast(
      `Logged ${quantity} ${quantity === 1 ? 'sapling' : 'saplings'} — +${eligiblePoints} EP pending verification!`
    );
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

      {/* Full-Width Scenic Banner */}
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

          <div className="mt-2.5 flex flex-wrap items-center gap-3.5">
            <img
              src="/images/opp-tree-plantation.jpg"
              alt="Watering young green saplings"
              className="h-14 w-14 shrink-0 rounded-2xl border border-[#cde4d5] object-cover shadow-md sm:h-16 sm:w-16"
            />
            <div className="min-w-0">
              <h1 className="flex flex-wrap items-center gap-2 text-[22px] font-black leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[31px] lg:text-[34px]">
                <span>Log Watering Contribution: Water 8 Saplings</span>
                <Sprout className="h-7 w-7 fill-[#4ade80] text-[#15803d]" strokeWidth={2.3} />
              </h1>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-semibold text-[#214537] sm:text-[14px]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-[#15803d]" strokeWidth={2.4} />
                  Punjabi Bagh, Delhi
                </span>
                <span className="text-[#64748b]">&bull;</span>
                <span>
                  Initiated by <strong className="text-[#0f7a34]">@AditiSharma</strong>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#dbeafe] px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#1e40af]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2563eb]" />
                  Maintenance Quest
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Full-Width Two-Column Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN — Sapling Health & Location */}
          <div className="space-y-4 rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.18),0_2px_8px_rgba(10,62,36,0.05)] lg:col-span-5">
            {/* Current Sapling Health (Pale Amber) */}
            <section className="rounded-[20px] border border-[#f3d997] bg-[#fef7e6] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#fde047] to-[#f59e0b] text-white shadow-sm">
                    <Heart className="h-5 w-5 fill-white/30" strokeWidth={2.5} />
                  </span>
                  <h2 className="text-[16.5px] font-extrabold text-[#0c2620]">
                    Current Sapling Health
                  </h2>
                </div>
                <span className="rounded-full bg-[#ffedd5] px-3 py-1 text-[11.5px] font-extrabold text-[#c2410c]">
                  65% (Needs Watering)
                </span>
              </div>

              <div className="mt-3.5 flex items-center gap-3">
                <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#e6dfd0]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#ea580c] transition-all duration-500"
                    style={{ width: '65%' }}
                  />
                </div>
                <span className="text-[14.5px] font-black text-[#14532d]">65%</span>
              </div>

              <p className="mt-2.5 flex items-center gap-1.5 text-[12.5px] font-bold text-[#354b50]">
                <Clock className="h-4 w-4 text-[#475569]" />
                <span>Last watered 50 hours ago</span>
              </p>
            </section>

            {/* Original Planting Photograph */}
            <div className="relative h-[228px] overflow-hidden rounded-[20px] border border-[#cde4d5] shadow-md sm:h-[252px]">
              <img
                src="/images/opp-tree-plantation.jpg"
                alt="Original planting photograph at Punjabi Bagh"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-[12px] font-extrabold text-[#0d2329] shadow-md">
                <ImageIcon className="h-4 w-4 text-[#15803d]" />
                Original Planting Photo
              </span>
            </div>

            {/* Project Location + Map + GPS Status Strip */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="flex items-center gap-2.5 rounded-2xl border border-[#dcebe2] bg-[#f6fbf8] p-3 sm:col-span-4">
                <MapPin className="h-5 w-5 shrink-0 text-[#15803d]" strokeWidth={2.5} />
                <div className="min-w-0 leading-tight">
                  <p className="text-[10.5px] font-bold text-[#526c70]">Project Location</p>
                  <p className="text-[12.5px] font-extrabold text-[#0f6c30]">
                    Punjabi Bagh, Delhi
                  </p>
                </div>
              </div>

              <div className="relative h-[86px] overflow-hidden rounded-2xl border border-[#c6e2cf] bg-[#eaf5ee] sm:col-span-4 sm:h-auto">
                <svg
                  viewBox="0 0 180 90"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <rect width="180" height="90" fill="#eef2ef" />
                  <ellipse cx="90" cy="45" rx="46" ry="26" fill="#c7f0ce" opacity="0.7" />
                  <path d="M 28 0 L 90 90" fill="none" stroke="#ffffff" strokeWidth="6" />
                  <path d="M 148 0 L 106 90" fill="none" stroke="#ffffff" strokeWidth="5" />
                  <path d="M 0 38 L 180 28" fill="none" stroke="#ffffff" strokeWidth="5" />
                </svg>
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1ea446] text-white shadow ring-2 ring-white">
                    <MapPin className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-[#dcebe2] bg-[#f6fbf8] p-3 sm:col-span-4">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    gps.status === 'verified'
                      ? 'bg-[#16a34a] text-white'
                      : 'bg-[#fef3c7] text-[#b45309]'
                  }`}
                >
                  {gps.status === 'verified' ? (
                    <Check className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-extrabold text-[#0d2329]">GPS Check</p>
                  <p
                    className={`text-[10.5px] font-bold ${
                      gps.status === 'verified' ? 'text-[#15803d]' : 'text-[#b45309]'
                    }`}
                  >
                    {gps.status === 'verified'
                      ? `Verified (${gps.distanceM}m)`
                      : 'Pending Check'}
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Project Detail Mini Cards */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-2xl border border-[#dcebe2] bg-[#f6fbf8] p-3">
                <Users className="h-5 w-5 shrink-0 text-[#15803d]" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[10px] font-semibold text-[#526c70]">Initiated by</p>
                  <p className="truncate text-[12px] font-extrabold text-[#0f7a34]">
                    @AditiSharma
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-[#dcebe2] bg-[#f6fbf8] p-3">
                <Calendar className="h-5 w-5 shrink-0 text-[#15803d]" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[10px] font-semibold text-[#526c70]">Project Started</p>
                  <p className="text-[12px] font-extrabold text-[#0d2329]">24 Dec</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-[#dcebe2] bg-[#f6fbf8] p-3">
                <Sprout className="h-5 w-5 shrink-0 text-[#15803d]" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[10px] font-semibold text-[#526c70]">Plantation Target</p>
                  <p className="text-[12px] font-extrabold text-[#0d2329]">8 Saplings</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — Log Your Watering Contribution */}
          <div className="lg:col-span-7">
            <section className="space-y-5 rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.18),0_2px_8px_rgba(10,62,36,0.05)] sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-[#e2efe6] pb-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
                  <Droplets className="h-5 w-5 fill-[#38bdf8]" strokeWidth={2.3} />
                </span>
                <h2 className="text-[19px] font-extrabold text-[#0c2620] sm:text-[21px]">
                  Log Your Watering Contribution
                </h2>
              </div>

              {/* Quest Progress Summary Strip */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#c6e8d0] bg-[#eefaf1] p-4 sm:grid-cols-2 sm:divide-x sm:divide-[#c6e8d0]">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#15803d] shadow-sm">
                    <Camera className="h-5 w-5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-bold text-[#4a656a]">Quest Progress</p>
                    <p className="text-[18px] font-black text-[#0f5e2c]">
                      {displayedCompleted} / {TOTAL_SAPLINGS} Saplings
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:pl-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#15803d] shadow-sm">
                    <Sprout className="h-5 w-5 fill-[#86efac]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-bold text-[#4a656a]">Remaining Target</p>
                    <p className="text-[18px] font-black text-[#0f5e2c]">
                      {displayedRemaining} {displayedRemaining === 1 ? 'Sapling' : 'Saplings'}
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
                    Watering Proof Submitted!
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[480px] text-[13.5px] leading-relaxed text-[#3e5c54]">
                    Logged watering for{' '}
                    <strong>
                      {quantity} {quantity === 1 ? 'sapling' : 'saplings'}
                    </strong>{' '}
                    at <strong>Punjabi Bagh, Delhi</strong> ({photoTimestamp}). Progress updated to{' '}
                    <strong>
                      {displayedCompleted}/{TOTAL_SAPLINGS} Saplings
                    </strong>
                    .
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fcd34d] bg-[#fef9c3] px-4 py-1.5 text-[12px] font-extrabold text-[#854d0e]">
                      <Clock className="h-3.5 w-3.5 text-[#b45309]" />
                      Status: Pending Verification
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b9e6c7] bg-white px-4 py-1.5 text-[12px] font-bold text-[#14532d]">
                      <Trophy className="h-3.5 w-3.5 text-[#15803d]" />
                      +{eligiblePoints} EP (only newly approved points)
                    </span>
                  </div>
                  <p className="mt-3 text-[11.5px] font-medium text-[#526c70]">
                    24-hour cooldown is now active. Maximum remaining reward is capped at +10 EP
                    (never re-awards +40 EP).
                  </p>
                  <div className="mt-5">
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
                  {/* Watering Quantity Controls (1 or 2) + Dynamic Reward Pill */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#0d2329]">
                        <Sprout className="h-4 w-4 text-[#15803d]" />
                        <span>How Many Saplings Did You Water Today?</span>
                      </p>
                      <div className="mt-2.5 flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Decrease saplings watered"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          disabled={quantity <= 1}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#bce3c8] bg-[#eefaf1] text-[#14532d] transition-colors hover:bg-[#dcfce7] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Minus className="h-4 w-4" strokeWidth={2.6} />
                        </button>
                        <span className="flex h-11 w-16 items-center justify-center rounded-xl border-[1.5px] border-[#b7dec4] bg-white text-[20px] font-black text-[#0d2329] shadow-sm">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase saplings watered"
                          onClick={() => setQuantity((q) => Math.min(REMAINING_MAX, q + 1))}
                          disabled={quantity >= REMAINING_MAX}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#bce3c8] bg-[#eefaf1] text-[#14532d] transition-colors hover:bg-[#dcfce7] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2.6} />
                        </button>
                        <span className="text-[11.5px] font-semibold text-[#526c70]">
                          Max {REMAINING_MAX} remaining
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Reward Pill (+5 EP / sapling, max +10 EP) */}
                    <div className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl border-[1.5px] border-[#efbe40] bg-gradient-to-r from-[#ffeda6] via-[#ffe070] to-[#f8c842] px-5 py-3 shadow-sm">
                      <Trophy className="h-6 w-6 text-[#92400e]" strokeWidth={2.5} />
                      <div className="leading-tight">
                        <p className="text-[18px] font-black text-[#472c00]">
                          +{eligiblePoints} EcoPoints
                        </p>
                        <p className="text-[10.5px] font-bold text-[#784900]">
                          (+5 EP per newly watered sapling)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* REUSED Live Camera Proof Panel */}
                  <LiveCameraProof
                    title="Live Camera Proof (Watering Activity)"
                    targetCoords={PUNJABI_BAGH_COORDS}
                    locationName="Punjabi Bagh, Delhi"
                    demoDistanceM={12}
                    capturedPhoto={capturedPhoto}
                    photoTimestamp={photoTimestamp}
                    gps={gps}
                    onGpsChange={setGps}
                    onPhotoCaptured={(url) => {
                      setCapturedPhoto(url);
                      setPhotoTimestamp(
                        new Date().toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      );
                      showToast('Live watering photo attached!');
                    }}
                    onRetake={() => {
                      setCapturedPhoto(null);
                      setPhotoTimestamp(null);
                    }}
                  />

                  {/* Condition Note (Optional) */}
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="wm-note"
                        className="text-[13px] font-extrabold text-[#0d2329]"
                      >
                        Condition Note{' '}
                        <span className="font-medium text-[#526c70]">(Optional)</span>
                      </label>
                      <span className="text-[11px] font-semibold text-[#5e777c]">
                        {note.length} / 200
                      </span>
                    </div>
                    <textarea
                      id="wm-note"
                      rows={2}
                      maxLength={200}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Describe the watering and sapling condition (e.g., soil moisture, plant health, any issues)..."
                      className="w-full resize-none rounded-xl border-[1.5px] border-[#cde0d4] bg-[#f9fcfa] p-3 text-[13px] font-medium text-[#0d2329] placeholder:text-[#7c9498] focus:border-[#15803d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#22c55e]/20"
                    />
                  </div>

                  {/* Cooldown & Primary Submission Row */}
                  <div className="flex flex-col items-stretch justify-between gap-3 border-t border-[#e2efe6] pt-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          inCooldown
                            ? 'bg-[#fef3c7] text-[#b45309]'
                            : 'bg-[#eefaf1] text-[#15803d]'
                        }`}
                      >
                        <Clock className="h-4 w-4" strokeWidth={2.5} />
                      </span>
                      <div className="leading-tight">
                        <p className="text-[12.5px] font-extrabold text-[#0d2329]">
                          Watering Cooldown
                        </p>
                        <p
                          className={`text-[11.5px] font-medium ${
                            inCooldown ? 'text-[#b45309]' : 'text-[#526c70]'
                          }`}
                        >
                          {inCooldown
                            ? `Active — next update allowed in ~${remainingHours}h`
                            : 'Next update allowed after 24 hours'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSubmit}
                      className={`group inline-flex h-[50px] shrink-0 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-extrabold transition-all sm:text-[15.5px] ${
                        canSubmit
                          ? 'bg-gradient-to-b from-[#178a35] to-[#0a5a24] text-white shadow-[0_14px_28px_-10px_rgba(12,94,39,0.55)] hover:-translate-y-0.5 hover:brightness-105'
                          : 'bg-gradient-to-b from-[#178a35]/80 to-[#0a5a24]/80 text-white/95 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span>
                        {inCooldown ? 'Cooldown Active' : 'Submit Watering Proof'}
                      </span>
                      {!inCooldown && (
                        <ArrowRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          strokeWidth={2.6}
                        />
                      )}
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        </div>
      </main>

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
