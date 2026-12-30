import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  Info,
  Leaf,
  MapPin,
  Navigation,
  RefreshCw,
  Smartphone,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { CLEANUP_ROLES, type CleanupRoleOption } from './CleanupSquadModal';

const EVENT_COORDS = { lat: 28.7098, lng: 77.2248 }; // Ghat Gate 2, Wazirabad, Delhi
const GEOFENCE_METERS = 500;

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

type GpsState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'verified'; distanceM: number; isDemo: boolean }
  | { status: 'outside'; distanceM: number }
  | { status: 'error'; message: string };

interface LiveCheckInModalProps {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  initialRoleId?: CleanupRoleOption['id'];
  onCheckInConfirmed?: (payload: {
    role: CleanupRoleOption;
    note: string;
    distanceM: number;
    isDemoGps: boolean;
    timestamp: string;
  }) => void;
}

/**
 * Reusable Live Check-In Modal.
 * - Matches reference proportions and fits cleanly in a single desktop view.
 * - Uses real browser Geolocation (500m geofence) and Webcam getUserMedia,
 *   with transparent demo fallbacks when testing off-site or without camera hardware.
 * - Gallery uploads are explicitly disabled; EcoPoints remain pending verification.
 */
export default function LiveCheckInModal({
  open,
  onClose,
  onBack,
  initialRoleId = 'collector',
  onCheckInConfirmed,
}: LiveCheckInModalProps) {
  const [selectedRoleId, setSelectedRoleId] = useState<CleanupRoleOption['id']>(initialRoleId);
  const [note, setNote] = useState('');
  const [gps, setGps] = useState<GpsState>({ status: 'idle' });
  const [captureMode, setCaptureMode] = useState<'select' | 'webcam' | 'phone'>('select');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<'webcam' | 'phone-demo' | 'webcam-demo' | null>(
    null
  );
  const [photoTimestamp, setPhotoTimestamp] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const selectedRole =
    CLEANUP_ROLES.find((r) => r.id === selectedRoleId) ?? CLEANUP_ROLES[0];

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Sync role when modal opens from CleanupSquadModal & reset transient state
  useEffect(() => {
    if (open) {
      setSelectedRoleId(initialRoleId);
      setNote('');
      setGps({ status: 'idle' });
      setCaptureMode('select');
      setCameraError(null);
      setCapturedPhoto(null);
      setPhotoSource(null);
      setPhotoTimestamp(null);
      setConfirmed(false);
    } else {
      stopCamera();
    }
  }, [open, initialRoleId, stopCamera]);

  // Body scroll lock + Escape key handling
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

  // Clean up camera tracks on unmount
  useEffect(() => stopCamera, [stopCamera]);

  const checkGeolocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGps({ status: 'error', message: 'Geolocation not supported by this browser.' });
      return;
    }
    setGps({ status: 'checking' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          EVENT_COORDS.lat,
          EVENT_COORDS.lng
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
              : 'Could not determine live GPS location.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  }, []);

  const applyDemoGps = () => {
    setGps({ status: 'verified', distanceM: 42, isDemo: true });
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
      setCameraError('Camera permission denied or no camera found.');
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
    setCapturedPhoto('/images/opp-lake-cleanup.jpg');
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

  const gpsVerified = gps.status === 'verified';
  const proofCaptured = Boolean(capturedPhoto);
  const canConfirm = gpsVerified && proofCaptured;

  const handleConfirm = () => {
    if (!canConfirm || gps.status !== 'verified') return;
    const stamp = photoTimestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setConfirmed(true);
    onCheckInConfirmed?.({
      role: selectedRole,
      note: note.trim(),
      distanceM: gps.distanceM,
      isDemoGps: gps.isDemo,
      timestamp: stamp,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-4"
          role="presentation"
        >
          {/* Dimmed translucent blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#051d13]/65 backdrop-blur-[5px]"
            aria-hidden="true"
          />

          {/* Main Centered White Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="live-checkin-title"
            className="relative z-10 flex max-h-[94vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-[24px] border border-white/95 bg-white shadow-[0_36px_90px_-16px_rgba(4,28,18,0.52)] sm:rounded-[28px] lg:h-[min(710px,93vh)]"
          >
            {/* Close X Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Live Check-In modal"
              className="absolute right-4 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#eff4f1] text-[#0d2329] transition-colors hover:bg-[#dcebe2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] sm:h-10 sm:w-10"
            >
              <X className="h-5 w-5" strokeWidth={2.6} />
            </button>

            {/* HEADER */}
            <div className="shrink-0 px-5 pb-3 pt-3.5 sm:px-7 sm:pt-4">
              <div className="flex flex-col gap-3 pr-11 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                  <img
                    src="/images/opp-lake-cleanup.jpg"
                    alt="Yamuna Lake Cleanup"
                    className="h-[64px] w-[64px] shrink-0 rounded-[16px] border border-[#dcebe2] object-cover object-bottom shadow-md sm:h-[82px] sm:w-[82px] xl:h-[92px] xl:w-[92px]"
                  />
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dbeafe] px-3 py-0.5 text-[11.5px] font-extrabold text-[#1e3a8a] sm:text-[12.5px]">
                      <Users className="h-3.5 w-3.5 text-[#2563eb]" strokeWidth={2.5} />
                      <span>Event Check-In</span>
                    </span>

                    <h2
                      id="live-checkin-title"
                      className="mt-1 flex flex-wrap items-center gap-2 text-[22px] font-black leading-tight tracking-[-0.025em] text-[#091f24] sm:text-[29px] xl:text-[34px]"
                    >
                      <span>Live Check-In</span>
                      <MapPin
                        className="h-6 w-6 fill-[#22c55e] text-[#15803d] sm:h-7 sm:w-7"
                        strokeWidth={2.4}
                      />
                    </h2>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#355156] sm:text-[13.5px]">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1a3136]">
                        <MapPin className="h-3.5 w-3.5 text-[#1f3b40]" strokeWidth={2.5} />
                        Yamuna Lake Cleanup
                      </span>
                      <span className="text-[#94a3b8]">&bull;</span>
                      <span>Ghat Gate 2, Wazirabad, Delhi</span>
                    </div>
                  </div>
                </div>

                {/* Golden Eligibility Badge (NOT yet awarded!) */}
                <div className="shrink-0 self-start sm:self-center">
                  <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#efbe40] bg-gradient-to-r from-[#ffeda6] via-[#ffe070] to-[#f8c842] px-4 py-2 text-[13.5px] font-black text-[#472c00] shadow-[0_8px_20px_-6px_rgba(202,138,4,0.48)] sm:px-5 sm:py-2.5 sm:text-[16px]">
                    <Trophy className="h-5 w-5 text-[#92400e]" strokeWidth={2.5} />
                    <span>Eligible for +{selectedRole.points} EcoPoints</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BODY */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 sm:px-7 sm:pb-4 lg:overflow-hidden">
              <AnimatePresence mode="wait">
                {confirmed ? (
                  <motion.div
                    key="checkin-confirmed"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="flex h-full flex-col items-center justify-center rounded-3xl border border-[#c6e8d0] bg-[#f1fcf4] p-6 text-center"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d] shadow-sm ring-4 ring-white">
                      <CheckCircle2 className="h-10 w-10" strokeWidth={2.5} />
                    </div>
                    <h3 className="mt-4 text-[24px] font-extrabold text-[#0c2620]">
                      Demo Check-In Confirmed!
                    </h3>
                    <p className="mt-1.5 max-w-[520px] text-[14px] leading-relaxed text-[#3e5c54]">
                      Your attendance for <strong>Yamuna Lake Cleanup</strong> as{' '}
                      <strong className="text-[#0f6c30]">{selectedRole.title}</strong> has been
                      logged at <strong>{photoTimestamp}</strong> (
                      {gps.status === 'verified' ? `${gps.distanceM} m` : 'on-site'}
                      {gps.status === 'verified' && gps.isDemo ? ' demo GPS' : ''}).
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#fcd34d] bg-[#fef9c3] px-4 py-1.5 text-[12.5px] font-bold text-[#854d0e]">
                      <Trophy className="h-4 w-4 text-[#b45309]" />
                      <span>
                        +{selectedRole.points} EP remains pending organizer verification
                      </span>
                    </div>
                    <p className="mt-3 text-[11.5px] font-medium text-[#526c70]">
                      Frontend demo mode — EcoPoints are not awarded automatically upon check-in.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="checkin-form"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5"
                  >
                    {/* LEFT SECTION — On-Site Check-In */}
                    <div className="flex min-h-0 flex-col gap-3 lg:col-span-6 lg:h-full">
                      {/* Mint Header + 3-Stage Progress Indicator */}
                      <div className="shrink-0 rounded-[20px] border border-[#c6e8d0] bg-[#eefaf1] p-4">
                        <div className="flex items-start gap-3">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#15803d] shadow-sm">
                            <MapPin
                              className="h-7 w-7 fill-[#22c55e]/25 text-[#15803d]"
                              strokeWidth={2.4}
                            />
                          </span>
                          <div>
                            <h3 className="text-[19px] font-extrabold leading-tight text-[#0c2620] xl:text-[21px]">
                              On-Site Check-In
                            </h3>
                            <p className="mt-0.5 text-[12.5px] font-medium text-[#3e5c54]">
                              Verify your physical presence at the event location.
                            </p>
                          </div>
                        </div>

                        {/* Stepper: Location → Proof → Confirmed */}
                        <div className="mt-4 flex items-center justify-between px-3 sm:px-6">
                          {/* Step 1: Location */}
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 font-bold transition-colors ${
                                gpsVerified
                                  ? 'border-[#16a34a] bg-[#16a34a] text-white shadow-sm'
                                  : 'border-[#94a3b8] bg-white text-[#475569]'
                              }`}
                            >
                              {gpsVerified ? (
                                <Check className="h-5 w-5" strokeWidth={2.8} />
                              ) : (
                                <MapPin className="h-4 w-4" />
                              )}
                            </span>
                            <span
                              className={`text-[12px] font-extrabold ${
                                gpsVerified ? 'text-[#0c5624]' : 'text-[#475569]'
                              }`}
                            >
                              Location
                            </span>
                          </div>

                          <span
                            className={`mx-2 h-[3px] flex-1 -translate-y-2.5 rounded-full transition-colors ${
                              gpsVerified ? 'bg-[#16a34a]' : 'bg-[#cbd5e1]'
                            }`}
                          />

                          {/* Step 2: Proof */}
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                                proofCaptured
                                  ? 'border-[#16a34a] bg-[#16a34a] text-white shadow-sm'
                                  : 'border-[#cbd5e1] bg-[#e9eff2] text-[#64748b]'
                              }`}
                            >
                              {proofCaptured ? (
                                <Check className="h-5 w-5" strokeWidth={2.8} />
                              ) : (
                                <Camera className="h-4 w-4" />
                              )}
                            </span>
                            <span
                              className={`text-[12px] font-extrabold ${
                                proofCaptured ? 'text-[#0c5624]' : 'text-[#64748b]'
                              }`}
                            >
                              Proof
                            </span>
                          </div>

                          <span
                            className={`mx-2 h-[3px] flex-1 -translate-y-2.5 rounded-full transition-colors ${
                              confirmed ? 'bg-[#16a34a]' : 'bg-[#cbd5e1]'
                            }`}
                          />

                          {/* Step 3: Confirmed */}
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                                confirmed
                                  ? 'border-[#16a34a] bg-[#16a34a] text-white shadow-sm'
                                  : 'border-[#cbd5e1] bg-[#e9eff2] text-[#64748b]'
                              }`}
                            >
                              <Trophy className="h-4 w-4" />
                            </span>
                            <span className="text-[12px] font-extrabold text-[#64748b]">
                              Confirmed
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Event Location Photo + Meeting-Point GPS Map */}
                      <div className="grid min-h-[175px] flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:min-h-0">
                        {/* Event Location Photograph */}
                        <div className="relative h-[180px] overflow-hidden rounded-[20px] border border-[#cde4d5] shadow-md sm:h-full">
                          <img
                            src="/images/opp-lake-cleanup.jpg"
                            alt="Event Location shoreline"
                            className="h-full w-full object-cover object-bottom"
                          />
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-center">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-[12px] font-extrabold text-[#0d2329] shadow-md backdrop-blur-sm">
                              <ImageIcon className="h-3.5 w-3.5 text-[#15803d]" />
                              <span>Event Location</span>
                            </span>
                          </div>
                        </div>

                        {/* Meeting Point Map + Live GPS Status */}
                        <div className="relative h-[180px] overflow-hidden rounded-[20px] border border-[#c6e2cf] bg-[#eaf5ee] shadow-md sm:h-full">
                          <svg
                            viewBox="0 0 260 180"
                            className="absolute inset-0 h-full w-full"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <defs>
                              <pattern
                                id="liveMapGrid"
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
                            <rect width="260" height="180" fill="url(#liveMapGrid)" />
                            <path
                              d="M 0 112 Q 130 68 260 128 L 260 180 L 0 180 Z"
                              fill="#c7f0ce"
                              opacity="0.7"
                            />
                            <path
                              d="M 0 128 Q 135 84 260 140"
                              fill="none"
                              stroke="#93d5f8"
                              strokeWidth="22"
                              opacity="0.72"
                            />
                            <path d="M 48 0 L 122 180" fill="none" stroke="#ffffff" strokeWidth="7" />
                            <path d="M 192 0 L 155 180" fill="none" stroke="#ffffff" strokeWidth="6" />
                            <path d="M 0 58 L 260 44" fill="none" stroke="#ffffff" strokeWidth="6" />
                          </svg>

                          {/* Geofence Ring + Pin */}
                          <div className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
                            <span
                              className={`absolute -inset-6 rounded-full border-2 border-dashed ${
                                gpsVerified
                                  ? 'border-[#16a34a] bg-[#22c55e]/20'
                                  : 'border-[#64748b] bg-[#94a3b8]/15'
                              }`}
                            />
                            <div
                              className={`relative flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-white/95 ${
                                gpsVerified ? 'bg-[#1ea446]' : 'bg-[#0f6c30]'
                              }`}
                            >
                              <MapPin className="h-6 w-6 fill-white/25" strokeWidth={2.5} />
                            </div>
                          </div>

                          {/* GPS Check Status Overlay Card */}
                          <div className="absolute bottom-2.5 left-2.5 right-2.5">
                            <div className="rounded-xl border border-[#dcebe2] bg-white/95 px-2.5 py-2 shadow-md backdrop-blur-sm">
                              {gps.status === 'verified' ? (
                                <div className="flex items-center gap-2">
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                  </span>
                                  <div className="min-w-0 leading-tight">
                                    <p className="text-[11px] font-extrabold text-[#0d2329]">
                                      GPS Check: Within
                                    </p>
                                    <p className="truncate text-[10.5px] font-extrabold text-[#15803d]">
                                      {gps.distanceM} m of Event{' '}
                                      {gps.isDemo ? '(Demo Verified)' : '(Verified)'}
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
                                      Demo 42 m
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT SECTION — Capture Check-In Proof + Additional Details */}
                    <div className="flex min-h-0 flex-col justify-between gap-3 lg:col-span-6 lg:h-full">
                      {/* Capture Check-In Proof */}
                      <div className="flex flex-col gap-2">
                        <div>
                          <h3 className="flex items-center gap-2 text-[18px] font-extrabold text-[#091f24] sm:text-[20px]">
                            <Leaf
                              className="h-5 w-5 fill-[#22c55e] text-[#15803d]"
                              strokeWidth={2.3}
                            />
                            <span>Capture Check-In Proof</span>
                          </h3>
                          <p className="mt-0.5 text-[12.5px] font-medium text-[#425e63]">
                            Take a live photo at the event location to complete check-in.
                          </p>
                        </div>

                        {/* Dashed Emerald Capture Panel */}
                        <div className="overflow-hidden rounded-[20px] border-2 border-dashed border-[#4da66a] bg-[#f8fdf9] p-3.5">
                          {capturedPhoto ? (
                            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                              <img
                                src={capturedPhoto}
                                alt="Captured check-in proof"
                                className="h-[132px] w-full rounded-xl border border-[#c6e8d0] object-cover sm:w-[190px]"
                              />
                              <div className="flex-1 space-y-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                                  {photoSource === 'webcam'
                                    ? 'Live Webcam Photo'
                                    : photoSource === 'phone-demo'
                                      ? 'Phone QR Photo (Demo)'
                                      : 'Sample Photo (Demo)'}
                                </span>
                                <p className="text-[11.5px] font-medium text-[#425e63]">
                                  Captured at <strong>{photoTimestamp}</strong>. Ready for
                                  verification.
                                </p>
                                <button
                                  type="button"
                                  onClick={handleRetake}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#9fd4b2] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#14532d] hover:bg-[#e8f8ed]"
                                >
                                  <RefreshCw className="h-3.5 w-3.5" />
                                  <span>Retake Photo</span>
                                </button>
                              </div>
                            </div>
                          ) : captureMode === 'webcam' ? (
                            <div className="space-y-2.5">
                              {cameraError ? (
                                <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3 text-center">
                                  <p className="text-[12px] font-bold text-[#b91c1c]">
                                    {cameraError}
                                  </p>
                                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => simulatePhoto('webcam-demo')}
                                      className="rounded-full bg-[#0f6c30] px-3.5 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#0a5223]"
                                    >
                                      Use Demo Live Photo
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setCaptureMode('select')}
                                      className="rounded-full border border-[#cbd5e1] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#334155]"
                                    >
                                      Back
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="relative h-[126px] overflow-hidden rounded-xl bg-[#0b1f18]">
                                    <video
                                      ref={videoRef}
                                      autoPlay
                                      playsInline
                                      muted
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <div className="flex items-center justify-center gap-2.5">
                                    <button
                                      type="button"
                                      onClick={captureFromWebcam}
                                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6c30] px-4 py-1.5 text-[12px] font-bold text-white hover:bg-[#0a5223]"
                                    >
                                      <Camera className="h-3.5 w-3.5" />
                                      <span>Capture Photo</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        stopCamera();
                                        setCaptureMode('select');
                                      }}
                                      className="rounded-full border border-[#cbd5e1] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#334155]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          ) : (
                            /* Default dual option view matching reference screenshot */
                            <div className="grid grid-cols-1 items-center gap-3.5 sm:grid-cols-2">
                              {/* Left: Use Webcam */}
                              <div className="flex flex-col items-center justify-center border-b border-[#d9ece0] pb-3 text-center sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#15803d] shadow-sm">
                                  <Camera className="h-7 w-7 fill-[#22c55e]/20" strokeWidth={2.4} />
                                </span>
                                <button
                                  type="button"
                                  onClick={startWebcam}
                                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-5 py-2 text-[13px] font-extrabold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                                >
                                  <Camera className="h-3.5 w-3.5" />
                                  <span>Use Webcam</span>
                                </button>
                              </div>

                              {/* Right: Snap on Phone (QR Sync) */}
                              <div className="flex items-center gap-3">
                                <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-xl border border-[#b7dec4] bg-white p-1.5 shadow-sm">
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
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#dff6e6] px-3 py-1.5 text-[12px] font-extrabold text-[#14532d] ring-1 ring-[#b7dec4] transition-colors hover:bg-[#ccf2d6]"
                                  >
                                    <Smartphone className="h-3.5 w-3.5 text-[#15803d]" />
                                    <span>Snap on Phone</span>
                                  </button>
                                  <p className="mt-1.5 text-[10.5px] font-medium leading-snug text-[#425e63]">
                                    Scan QR for mobile camera + live GPS sync{' '}
                                    <span className="text-[#15803d]">(click to demo)</span>
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Bottom Auto-Attach & Gallery Disabled Strip */}
                          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl bg-[#e6f7eb] px-3 py-2 text-[11.5px] font-extrabold text-[#14532d]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
                              GPS &amp; Timestamp Auto-Attached
                            </span>
                            <span className="hidden text-[#86c99c] sm:inline">&bull;</span>
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="h-3.5 w-3.5 text-[#15803d]" />
                              Gallery Uploads Disabled
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Additional Details: Volunteer Role + Optional Note */}
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="lci-role"
                            className="mb-1 block text-[13px] font-extrabold text-[#0d2329]"
                          >
                            Volunteer Role{' '}
                            <span className="font-medium text-[#526c70]">(Your Contribution)</span>
                          </label>
                          <div className="relative">
                            <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0d2329]" />
                            <select
                              id="lci-role"
                              value={selectedRoleId}
                              onChange={(e) =>
                                setSelectedRoleId(e.target.value as CleanupRoleOption['id'])
                              }
                              className="h-11 w-full appearance-none rounded-xl border-[1.5px] border-[#cde0d4] bg-white pl-10 pr-9 text-[13.5px] font-bold text-[#0d2329] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#22c55e]/20"
                            >
                              {CLEANUP_ROLES.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.title} (+{r.points} EP)
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#476065]" />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="lci-note"
                            className="mb-1 block text-[13px] font-extrabold text-[#0d2329]"
                          >
                            Additional Note{' '}
                            <span className="font-medium text-[#526c70]">(Optional)</span>
                          </label>
                          <input
                            id="lci-note"
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Add a note (e.g., started cleanup at 8:00 AM, team size, etc.)..."
                            className="h-11 w-full rounded-xl border-[1.5px] border-[#cde0d4] bg-white px-3.5 text-[13px] font-medium text-[#0d2329] placeholder:text-[#7c9498] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#22c55e]/20"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* FOOTER */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#e5efe8] bg-white px-5 py-3 sm:px-7 sm:py-3.5">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#1d393e] sm:text-[13.5px]">
                {onBack && !confirmed ? (
                  <button
                    type="button"
                    onClick={onBack}
                    className="mr-1 inline-flex items-center gap-1 rounded-full bg-[#eff8f2] px-2.5 py-1 text-[12px] font-bold text-[#14532d] hover:bg-[#dcfce7]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Squad</span>
                  </button>
                ) : null}
                <Info className="h-[18px] w-[18px] shrink-0 text-[#0d2329]" strokeWidth={2.2} />
                <span>Check-in is valid only within 500 meters of the event location.</span>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-4 py-2 text-[14px] font-extrabold text-[#163322] transition-colors hover:bg-[#f1f6f3] sm:text-[15.5px]"
                >
                  {confirmed ? 'Done' : 'Cancel'}
                </button>

                {!confirmed && (
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={!canConfirm}
                    className={`group inline-flex h-[46px] items-center justify-center gap-2 rounded-full px-7 text-[15px] font-extrabold transition-all sm:h-[48px] sm:px-8 sm:text-[16px] ${
                      canConfirm
                        ? 'bg-gradient-to-b from-[#178a35] to-[#0a5a24] text-white shadow-[0_12px_24px_-8px_rgba(12,94,39,0.55)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0'
                        : 'cursor-not-allowed bg-[#cbd5e1] text-[#64748b]'
                    }`}
                  >
                    <span>Confirm Check-In</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.6} />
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
