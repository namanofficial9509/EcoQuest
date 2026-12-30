import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Heart,
  Image as ImageIcon,
  Info,
  Leaf,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sprout,
  Trophy,
  X,
} from 'lucide-react';

const NODE_COORDS = { lat: 28.6692, lng: 77.1317 }; // Punjabi Bagh Node, Delhi
const GEOFENCE_METERS = 500;
const EP_PER_SAPLING = 5;
const MAX_SAPLINGS = 8;
const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const COOLDOWN_STORAGE_KEY = 'ecoquest_water8_cooldown_until';

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function readCooldownUntil(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const val = raw ? Number(raw) : 0;
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function writeCooldownUntil(ts: number) {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(ts));
  } catch {
    // ignore storage errors in private mode
  }
}

type GpsState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'verified'; distanceM: number; isDemo: boolean }
  | { status: 'outside'; distanceM: number }
  | { status: 'error'; message: string };

interface WateringQuestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted?: (payload: {
    saplings: number;
    eligiblePoints: number;
    note: string;
    timestamp: string;
  }) => void;
}

/**
 * Reusable Water 8 Saplings Contribution Modal.
 * - Matches the exact dimensions & non-scrolling single desktop view of CleanupSquadModal.
 * - Enforces 1–8 sapling selector (+5 EP/sapling, max +40 EP), live camera/QR proof
 *   (gallery uploads disabled), GPS geofence check (with Demo 12 m fallback),
 *   24-hour cooldown preventing duplicate submissions, and Pending Verification state
 *   (does NOT credit EcoPoints directly on the frontend).
 */
export default function WateringQuestModal({
  open,
  onClose,
  onSubmitted,
}: WateringQuestModalProps) {
  const [saplings, setSaplings] = useState<number>(8);
  const [note, setNote] = useState('');
  const [gps, setGps] = useState<GpsState>({ status: 'idle' });
  const [captureMode, setCaptureMode] = useState<'select' | 'webcam'>('select');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<'webcam' | 'phone-demo' | 'webcam-demo' | null>(
    null
  );
  const [photoTimestamp, setPhotoTimestamp] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const eligiblePoints = Math.min(saplings * EP_PER_SAPLING, MAX_SAPLINGS * EP_PER_SAPLING);
  const inCooldown = cooldownUntil > Date.now();
  const remainingHours = inCooldown
    ? Math.max(1, Math.ceil((cooldownUntil - Date.now()) / (60 * 60 * 1000)))
    : 0;

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (open) {
      setCooldownUntil(readCooldownUntil());
      setSubmitted(false);
      setGps({ status: 'idle' });
      setCaptureMode('select');
      setCameraError(null);
      setCapturedPhoto(null);
      setPhotoSource(null);
      setPhotoTimestamp(null);
    } else {
      stopCamera();
    }
  }, [open, stopCamera]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => stopCamera, [stopCamera]);

  const checkGeolocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGps({ status: 'error', message: 'Geolocation unavailable in this browser.' });
      return;
    }
    setGps({ status: 'checking' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          NODE_COORDS.lat,
          NODE_COORDS.lng
        );
        if (dist <= GEOFENCE_METERS) {
          setGps({ status: 'verified', distanceM: dist, isDemo: false });
        } else {
          setGps({ status: 'outside', distanceM: dist });
        }
      },
      (err) => {
        setGps({
          status: 'error',
          message:
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied.'
              : 'Could not read live GPS location.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  }, []);

  const applyDemoGps = () => {
    setGps({ status: 'verified', distanceM: 12, isDemo: true });
  };

  const startWebcam = async () => {
    setCaptureMode('webcam');
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API unavailable in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setCameraError('Camera permission denied or no camera detected.');
    }
  };

  const captureFromWebcam = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.85));
    setPhotoSource('webcam');
    setPhotoTimestamp(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    stopCamera();
    setCaptureMode('select');
  };

  const simulatePhoto = (source: 'webcam-demo' | 'phone-demo') => {
    stopCamera();
    setCapturedPhoto('/images/opp-tree-plantation.jpg');
    setPhotoSource(source);
    setPhotoTimestamp(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setCaptureMode('select');
    setCameraError(null);
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    setPhotoSource(null);
    setPhotoTimestamp(null);
    setCameraError(null);
    setCaptureMode('select');
  };

  const canSubmit =
    !inCooldown &&
    saplings >= 1 &&
    saplings <= MAX_SAPLINGS &&
    gps.status === 'verified' &&
    Boolean(capturedPhoto);

  const handleSubmit = () => {
    if (!canSubmit) return;
    const ts =
      photoTimestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nextCooldown = Date.now() + COOLDOWN_MS;
    writeCooldownUntil(nextCooldown);
    setCooldownUntil(nextCooldown);
    setSubmitted(true);
    onSubmitted?.({
      saplings,
      eligiblePoints,
      note: note.trim(),
      timestamp: ts,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
          role="presentation"
        >
          {/* Dimmed translucent blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#051d13]/60 backdrop-blur-[4px]"
            aria-hidden="true"
          />

          {/* Centered Modal — exact same dimensions & single desktop view as CleanupSquadModal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="watering-quest-title"
            className="relative z-10 flex max-h-[94vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-[24px] border border-white/95 bg-white shadow-[0_36px_90px_-16px_rgba(4,28,18,0.52)] sm:rounded-[28px] lg:h-[min(740px,93vh)]"
          >
            {/* Close X */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#eff4f1] text-[#0d2329] transition-colors hover:bg-[#dcebe2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] sm:h-10 sm:w-10"
            >
              <X className="h-5 w-5" strokeWidth={2.6} />
            </button>

            {/* HEADER */}
            <div className="shrink-0 px-5 pb-2.5 pt-3.5 sm:px-7 sm:pb-3.5 sm:pt-4">
              <div className="flex flex-col gap-3 pr-11 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                  <img
                    src="/images/opp-tree-plantation.jpg"
                    alt="Watering young green saplings"
                    className="h-[64px] w-[64px] shrink-0 rounded-[16px] border border-[#dcebe2] object-cover shadow-md sm:h-[82px] sm:w-[82px] xl:h-[94px] xl:w-[94px]"
                  />
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d7effb] px-3 py-0.5 text-[11.5px] font-extrabold text-[#0c4a6e] sm:text-[12.5px]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#0284c7]" strokeWidth={2.5} />
                      <span>Maintenance Quest</span>
                    </span>

                    <h2
                      id="watering-quest-title"
                      className="mt-1 flex flex-wrap items-center gap-2 text-[22px] font-black leading-tight tracking-[-0.025em] text-[#091f24] sm:text-[28px] xl:text-[34px]"
                    >
                      <span>Water 8 Saplings</span>
                      <Sprout
                        className="h-6 w-6 fill-[#4ade80] text-[#15803d] sm:h-7 sm:w-7 xl:h-8 xl:w-8"
                        strokeWidth={2.3}
                      />
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#355156] sm:text-[13.5px]">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1a3136]">
                        <MapPin className="h-3.5 w-3.5 text-[#1f3b40]" strokeWidth={2.5} />
                        Punjabi Bagh, Delhi
                      </span>
                      <span className="text-[#94a3b8]">&bull;</span>
                      <span>
                        Initiated by{' '}
                        <strong className="font-extrabold text-[#0f7a34]">@AditiSharma</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Golden Reward Badge */}
                <div className="shrink-0 self-start sm:self-center">
                  <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#efbe40] bg-gradient-to-r from-[#ffeda6] via-[#ffe070] to-[#f8c842] px-4 py-2 text-[14px] font-black text-[#472c00] shadow-[0_8px_20px_-6px_rgba(202,138,4,0.48)] sm:px-5 sm:py-2.5 sm:text-[17px]">
                    <Trophy className="h-5 w-5 text-[#92400e]" strokeWidth={2.5} />
                    <span>+40 EcoPoints (+5/sapling)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BODY — Single non-scrolling view on desktop; scrollable on mobile */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 sm:px-7 sm:pb-4 lg:overflow-hidden">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="water-submitted"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="flex h-full flex-col items-center justify-center rounded-3xl border border-[#c6e8d0] bg-[#f1fcf4] p-6 text-center"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d] shadow-sm ring-4 ring-white">
                      <CheckCircle2 className="h-10 w-10" strokeWidth={2.5} />
                    </div>
                    <h3 className="mt-4 text-[24px] font-extrabold text-[#0c2620]">
                      Contribution Submitted!
                    </h3>
                    <p className="mt-1.5 max-w-[520px] text-[14px] leading-relaxed text-[#3e5c54]">
                      Logged watering for{' '}
                      <strong className="text-[#0f6c30]">
                        {saplings} {saplings === 1 ? 'sapling' : 'saplings'}
                      </strong>{' '}
                      at <strong>Punjabi Bagh, Delhi</strong> ({photoTimestamp}).
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fcd34d] bg-[#fef9c3] px-4 py-1.5 text-[12.5px] font-extrabold text-[#854d0e]">
                        <Clock className="h-4 w-4 text-[#b45309]" />
                        <span>Status: Pending Verification</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bce3c8] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#14532d]">
                        <Trophy className="h-4 w-4 text-[#15803d]" />
                        <span>+{eligiblePoints} EP awarded after verification</span>
                      </span>
                    </div>
                    <p className="mt-3 text-[11.5px] font-medium text-[#526c70]">
                      24-hour cooldown is now active for this watering node. EcoPoints are not
                      credited directly on submission.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="water-form"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5"
                  >
                    {/* LEFT PANEL — Sapling Health */}
                    <div className="flex min-h-0 flex-col gap-3 lg:col-span-6 lg:h-full">
                      {/* Pale Amber Health Status Card */}
                      <div className="shrink-0 rounded-[20px] border border-[#f3d997] bg-[#fef7e6] p-4 xl:p-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fde047] to-[#f59e0b] text-white shadow-sm xl:h-12 xl:w-12">
                            <Heart className="h-6 w-6 fill-white/30" strokeWidth={2.5} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[16px] font-black leading-tight text-[#0d2329] sm:text-[18px] xl:text-[19px]">
                              Current Health:{' '}
                              <span className="text-[#c2410c]">65% (Needs Watering)</span>
                            </p>
                          </div>
                        </div>

                        {/* Orange Health Progress Bar */}
                        <div className="mt-3.5 flex items-center gap-3">
                          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#e6dfd0]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#ea580c] transition-all duration-500"
                              style={{ width: '65%' }}
                            />
                          </div>
                          <span className="shrink-0 text-[15px] font-black text-[#14532d]">65%</span>
                        </div>

                        <p className="mt-3 flex items-center gap-2 text-[13.5px] font-bold text-[#2b3f44] sm:text-[14.5px]">
                          <Clock className="h-4 w-4 shrink-0 text-[#475569]" strokeWidth={2.5} />
                          <span>Last watered 50 hours ago</span>
                        </p>
                      </div>

                      {/* Original Planting Photo + GPS Map Card */}
                      <div className="grid min-h-[175px] flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:min-h-0">
                        {/* Original Planting Photograph */}
                        <div className="relative h-[180px] overflow-hidden rounded-[20px] border border-[#cde4d5] shadow-md sm:h-full">
                          <img
                            src="/images/opp-tree-plantation.jpg"
                            alt="Original planting photo"
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-center">
                            <span className="inline-flex max-w-full items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-[11.5px] font-extrabold text-[#0d2329] shadow-md backdrop-blur-sm">
                              <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                              <span className="truncate">Original Planting Photo</span>
                            </span>
                          </div>
                        </div>

                        {/* GPS Node Verification Map */}
                        <div className="relative h-[180px] overflow-hidden rounded-[20px] border border-[#c6e2cf] bg-[#eaf5ee] shadow-md sm:h-full">
                          <svg
                            viewBox="0 0 260 180"
                            className="absolute inset-0 h-full w-full"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <defs>
                              <pattern
                                id="waterMapGrid"
                                width="26"
                                height="26"
                                patternUnits="userSpaceOnUse"
                              >
                                <path
                                  d="M 26 0 L 0 0 0 26"
                                  fill="none"
                                  stroke="#cbd5d1"
                                  strokeWidth="0.6"
                                  opacity="0.55"
                                />
                              </pattern>
                            </defs>
                            <rect width="260" height="180" fill="#eef2ef" />
                            <rect width="260" height="180" fill="url(#waterMapGrid)" />
                            <ellipse cx="130" cy="88" rx="64" ry="44" fill="#c7f0ce" opacity="0.65" />
                            <path d="M 38 0 L 128 180" fill="none" stroke="#ffffff" strokeWidth="7" />
                            <path d="M 210 0 L 160 180" fill="none" stroke="#ffffff" strokeWidth="6" />
                            <path d="M 0 68 L 260 52" fill="none" stroke="#ffffff" strokeWidth="6" />
                          </svg>

                          {/* Geofence Ring + Pin */}
                          <div className="pointer-events-none absolute left-1/2 top-[39%] -translate-x-1/2 -translate-y-1/2">
                            <span
                              className={`absolute -inset-6 rounded-full border-2 border-dashed ${
                                gps.status === 'verified'
                                  ? 'border-[#16a34a] bg-[#22c55e]/20'
                                  : 'border-[#64748b] bg-[#94a3b8]/15'
                              }`}
                            />
                            <div
                              className={`relative flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white/95 ${
                                gps.status === 'verified' ? 'bg-[#1ea446]' : 'bg-[#0f6c30]'
                              }`}
                            >
                              <MapPin className="h-6 w-6 fill-white/25" strokeWidth={2.5} />
                            </div>
                          </div>

                          <div className="absolute bottom-2.5 left-2.5 right-2.5">
                            <div className="rounded-xl border border-[#dcebe2] bg-white/95 px-2.5 py-2 shadow-md backdrop-blur-sm">
                              {gps.status === 'verified' ? (
                                <div className="flex items-center gap-2">
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                  </span>
                                  <div className="min-w-0 leading-tight">
                                    <p className="text-[11px] font-extrabold text-[#0d2329]">
                                      GPS Check: Within {gps.distanceM}m
                                    </p>
                                    <p className="truncate text-[10.5px] font-extrabold text-[#15803d]">
                                      of Node {gps.isDemo ? '(Demo Verified)' : '(Verified)'}
                                    </p>
                                  </div>
                                </div>
                              ) : gps.status === 'checking' ? (
                                <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#0c4a6e]">
                                  <Navigation className="h-3.5 w-3.5 animate-pulse" />
                                  Checking live GPS...
                                </p>
                              ) : (
                                <div className="space-y-1">
                                  {gps.status === 'outside' && (
                                    <p className="text-[10.5px] font-bold text-[#b45309]">
                                      {gps.distanceM.toLocaleString()} m away (&gt; 500 m limit).
                                    </p>
                                  )}
                                  {gps.status === 'error' && (
                                    <p className="text-[10.5px] font-bold text-[#dc2626]">
                                      {gps.message}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={checkGeolocation}
                                      className="flex-1 rounded-full bg-[#0f6c30] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0a5223]"
                                    >
                                      Verify GPS
                                    </button>
                                    <button
                                      type="button"
                                      onClick={applyDemoGps}
                                      className="rounded-full border border-[#9fd4b2] bg-[#eefaf1] px-2 py-1 text-[10px] font-bold text-[#14532d] hover:bg-[#dcfce7]"
                                    >
                                      Demo 12 m
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT PANEL — Log Your Contribution */}
                    <div className="flex min-h-0 flex-col justify-between gap-2.5 rounded-[22px] border border-[#c8ebd3] bg-[#f1fbf4] p-4 lg:col-span-6 lg:h-full xl:p-5">
                      {/* Saplings Watered Selector (1–8) */}
                      <div>
                        <h3 className="flex items-center gap-2 text-[18px] font-extrabold text-[#091f24] xl:text-[21px]">
                          <Leaf
                            className="h-5 w-5 fill-[#22c55e] text-[#15803d]"
                            strokeWidth={2.3}
                          />
                          <span>Log Your Contribution</span>
                        </h3>

                        <p className="mt-2 text-[12.5px] font-extrabold text-[#0d2329]">
                          Saplings Watered
                        </p>

                        <div
                          className="mt-1.5 grid grid-cols-8 gap-1.5"
                          role="radiogroup"
                          aria-label="Number of saplings watered"
                        >
                          {Array.from({ length: MAX_SAPLINGS }, (_, i) => i + 1).map((num) => {
                            const active = saplings === num;
                            return (
                              <button
                                key={num}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setSaplings(num)}
                                className={`flex h-9 items-center justify-center rounded-xl border text-[13.5px] font-extrabold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] xl:h-10 xl:text-[14.5px] ${
                                  active
                                    ? 'border-[#127a34] bg-[#127a34] text-white shadow-sm'
                                    : 'border-[#cde4d5] bg-white text-[#0d2329] hover:border-[#8fd1a3] hover:bg-[#e5f8ea]'
                                }`}
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-2 flex items-center justify-center gap-1.5 rounded-full bg-[#dff7e5] px-3 py-1.5 text-[12px] font-extrabold text-[#0f5e2c] xl:text-[12.5px]">
                          <Sprout className="h-3.5 w-3.5 text-[#15803d]" strokeWidth={2.5} />
                          <span>
                            {saplings} {saplings === 1 ? 'Sapling' : 'Saplings'} Selected = +
                            {eligiblePoints} EP (Pending Verification)
                          </span>
                        </div>
                      </div>

                      {/* Live Camera Proof */}
                      <div>
                        <p className="mb-1.5 text-[12.5px] font-extrabold text-[#0d2329]">
                          Live Camera Proof
                        </p>

                        <div className="overflow-hidden rounded-[18px] border-2 border-dashed border-[#4da66a] bg-white p-3">
                          {capturedPhoto ? (
                            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                              <img
                                src={capturedPhoto}
                                alt="Watering proof preview"
                                className="h-[106px] w-full rounded-xl border border-[#c6e8d0] object-cover sm:w-[165px]"
                              />
                              <div className="flex-1 space-y-1.5">
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#14532d]">
                                  <Check className="h-3 w-3" strokeWidth={2.8} />
                                  {photoSource === 'webcam'
                                    ? 'Live Webcam Photo'
                                    : photoSource === 'phone-demo'
                                      ? 'Phone Sync (Demo)'
                                      : 'Sample Photo (Demo)'}
                                </span>
                                <p className="text-[11px] font-medium text-[#425e63]">
                                  Captured at <strong>{photoTimestamp}</strong>. GPS &amp; timestamp
                                  attached.
                                </p>
                                <button
                                  type="button"
                                  onClick={handleRetake}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#9fd4b2] bg-[#f4fbf6] px-3 py-1 text-[11.5px] font-bold text-[#14532d] hover:bg-[#e5f8ea]"
                                >
                                  <RefreshCw className="h-3 w-3" />
                                  <span>Retake</span>
                                </button>
                              </div>
                            </div>
                          ) : captureMode === 'webcam' ? (
                            <div className="space-y-2">
                              {cameraError ? (
                                <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-2.5 text-center">
                                  <p className="text-[11.5px] font-bold text-[#b91c1c]">
                                    {cameraError}
                                  </p>
                                  <div className="mt-2 flex justify-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => simulatePhoto('webcam-demo')}
                                      className="rounded-full bg-[#0f6c30] px-3 py-1 text-[11px] font-bold text-white"
                                    >
                                      Use Demo Photo
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setCaptureMode('select')}
                                      className="rounded-full border border-[#cbd5e1] bg-white px-3 py-1 text-[11px] font-bold text-[#334155]"
                                    >
                                      Back
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="relative h-[108px] overflow-hidden rounded-xl bg-[#0b1f18]">
                                    <video
                                      ref={videoRef}
                                      autoPlay
                                      playsInline
                                      muted
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <div className="flex justify-center gap-2">
                                    <button
                                      type="button"
                                      onClick={captureFromWebcam}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#0f6c30] px-4 py-1.5 text-[11.5px] font-bold text-white"
                                    >
                                      <Camera className="h-3.5 w-3.5" />
                                      <span>Capture</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        stopCamera();
                                        setCaptureMode('select');
                                      }}
                                      className="rounded-full border border-[#cbd5e1] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#334155]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
                              {/* Use Webcam */}
                              <div className="flex flex-col items-center border-b border-[#e0efe5] pb-2.5 text-center sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
                                  <Camera className="h-6 w-6 fill-[#22c55e]/20" strokeWidth={2.4} />
                                </span>
                                <button
                                  type="button"
                                  onClick={startWebcam}
                                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-4 py-1.5 text-[12px] font-extrabold text-white shadow-sm hover:brightness-105"
                                >
                                  <Camera className="h-3.5 w-3.5" />
                                  <span>Use Webcam</span>
                                </button>
                                <p className="mt-1 text-[10px] font-medium text-[#526c70]">
                                  Instant desktop capture
                                </p>
                              </div>

                              {/* Snap on Phone */}
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-xl border border-[#b7dec4] bg-white p-1.5 shadow-sm">
                                  <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
                                    <rect x="6" y="6" width="28" height="28" rx="3" fill="#0d2329" />
                                    <rect x="12" y="12" width="16" height="16" rx="1.5" fill="#fff" />
                                    <rect x="16" y="16" width="8" height="8" rx="1" fill="#15803d" />
                                    <rect x="66" y="6" width="28" height="28" rx="3" fill="#0d2329" />
                                    <rect x="72" y="12" width="16" height="16" rx="1.5" fill="#fff" />
                                    <rect x="76" y="16" width="8" height="8" rx="1" fill="#15803d" />
                                    <rect x="6" y="66" width="28" height="28" rx="3" fill="#0d2329" />
                                    <rect x="12" y="72" width="16" height="16" rx="1.5" fill="#fff" />
                                    <rect x="16" y="76" width="8" height="8" rx="1" fill="#15803d" />
                                    <rect x="44" y="10" width="8" height="8" fill="#0d2329" />
                                    <rect x="44" y="26" width="8" height="10" fill="#15803d" />
                                    <rect x="12" y="44" width="12" height="8" fill="#0d2329" />
                                    <rect x="36" y="44" width="20" height="8" fill="#15803d" />
                                    <rect x="66" y="44" width="18" height="8" fill="#0d2329" />
                                    <rect x="44" y="64" width="10" height="12" fill="#0d2329" />
                                    <rect x="62" y="66" width="14" height="10" fill="#15803d" />
                                    <rect x="80" y="64" width="12" height="14" fill="#0d2329" />
                                    <rect x="48" y="82" width="16" height="10" fill="#0d2329" />
                                    <rect x="72" y="84" width="18" height="8" fill="#15803d" />
                                  </svg>
                                </div>
                                <div className="min-w-0 text-left">
                                  <button
                                    type="button"
                                    onClick={() => simulatePhoto('phone-demo')}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#dff6e6] px-2.5 py-1 text-[11px] font-extrabold text-[#14532d] ring-1 ring-[#b7dec4] hover:bg-[#ccf2d6]"
                                  >
                                    <Smartphone className="h-3 w-3 text-[#15803d]" />
                                    <span>Snap on Phone</span>
                                  </button>
                                  <p className="mt-1 text-[9.5px] font-medium leading-snug text-[#425e63]">
                                    Scan QR for mobile camera + GPS sync{' '}
                                    <span className="text-[#15803d]">(demo)</span>
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-xl bg-[#e6f7eb] px-2.5 py-1.5 text-[10.5px] font-extrabold text-[#14532d] xl:text-[11px]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[#15803d]" />
                              GPS &amp; Timestamp Auto-Attached
                            </span>
                            <span className="hidden text-[#86c99c] sm:inline">&bull;</span>
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="h-3 w-3 text-[#15803d]" />
                              Gallery Uploads Disabled
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Condition Note */}
                      <div>
                        <label
                          htmlFor="wq-note"
                          className="mb-1 block text-[12.5px] font-extrabold text-[#0d2329]"
                        >
                          Condition Note{' '}
                          <span className="font-medium text-[#526c70]">(Optional)</span>
                        </label>
                        <input
                          id="wq-note"
                          type="text"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Add condition note (e.g., Soil dry, fencing intact)..."
                          className="h-10 w-full rounded-xl border-[1.5px] border-[#cde0d4] bg-white px-3.5 text-[12.5px] font-medium text-[#0d2329] placeholder:text-[#7c9498] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#22c55e]/20"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* FOOTER */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#e5efe8] bg-white px-5 py-2.5 sm:px-7 sm:py-3.5">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#1d393e] sm:text-[13.5px]">
                <Info className="h-[18px] w-[18px] shrink-0 text-[#0d2329]" strokeWidth={2.2} />
                {inCooldown && !submitted ? (
                  <span className="text-[#b45309]">
                    Cooldown active — next check-in allowed in ~{remainingHours}h.
                  </span>
                ) : (
                  <span>24h cooldown applies after check-in.</span>
                )}
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-4 py-2 text-[14px] font-extrabold text-[#163322] transition-colors hover:bg-[#f1f6f3] sm:text-[15.5px]"
                >
                  {submitted ? 'Close' : 'Cancel'}
                </button>

                {!submitted && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    className={`inline-flex h-[44px] items-center justify-center gap-2 rounded-full px-6 text-[14.5px] font-extrabold transition-all sm:h-[48px] sm:px-8 sm:text-[16px] ${
                      canSubmit
                        ? 'bg-gradient-to-b from-[#178a35] to-[#0a5a24] text-white shadow-[0_12px_24px_-8px_rgba(12,94,39,0.55)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0'
                        : 'cursor-not-allowed bg-[#cbd5e1] text-[#64748b]'
                    }`}
                  >
                    <span>
                      {inCooldown
                        ? 'Cooldown Active'
                        : `Submit Contribution (+${eligiblePoints} EP)`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
