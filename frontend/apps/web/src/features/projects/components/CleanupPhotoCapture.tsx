import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Image as ImageIcon,
  MapPin,
  Navigation,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import type { ProofGpsState } from './LiveCameraProof';

const YAMUNA_COORDS = { lat: 28.7098, lng: 77.2248 };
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

interface CleanupPhotoCaptureProps {
  beforePhoto: string | null;
  afterPhoto: string | null;
  gps: ProofGpsState;
  onGpsChange: (gps: ProofGpsState) => void;
  onBeforeCapture: (dataUrl: string) => void;
  onAfterCapture: (dataUrl: string) => void;
}

/**
 * Dual Before & After Cleanup Proof capture panel.
 * - Supports live webcam capture & retake for BOTH mandatory slots.
 * - Supports Snap on Phone QR sync demo flow.
 * - Explicitly disables gallery uploads.
 * - Tracks real browser GPS verification + clearly labeled Demo 18 m fallback.
 */
export default function CleanupPhotoCapture({
  beforePhoto,
  afterPhoto,
  gps,
  onGpsChange,
  onBeforeCapture,
  onAfterCapture,
}: CleanupPhotoCaptureProps) {
  const [targetSlot, setTargetSlot] = useState<'before' | 'after'>('before');
  const [webcamActive, setWebcamActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setWebcamActive(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const checkGps = () => {
    if (!('geolocation' in navigator)) {
      onGpsChange({ status: 'error', message: 'Geolocation unavailable in this browser.' });
      return;
    }
    onGpsChange({ status: 'checking' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          YAMUNA_COORDS.lat,
          YAMUNA_COORDS.lng
        );
        if (dist <= GEOFENCE_METERS) {
          onGpsChange({ status: 'verified', distanceM: dist, isDemo: false });
        } else {
          onGpsChange({ status: 'outside', distanceM: dist });
        }
      },
      (err) => {
        onGpsChange({
          status: 'error',
          message:
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied.'
              : 'Could not read live GPS location.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  };

  const startWebcam = async (slot?: 'before' | 'after') => {
    const nextSlot = slot ?? targetSlot;
    setTargetSlot(nextSlot);
    setCameraError(null);
    setWebcamActive(true);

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
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    if (targetSlot === 'before') {
      onBeforeCapture(dataUrl);
      if (!afterPhoto) setTargetSlot('after');
    } else {
      onAfterCapture(dataUrl);
    }
    stopCamera();
  };

  const simulateSlotPhoto = (slot: 'before' | 'after') => {
    stopCamera();
    setCameraError(null);
    if (slot === 'before') {
      onBeforeCapture('/images/opp-lake-cleanup.jpg');
      if (!afterPhoto) setTargetSlot('after');
    } else {
      onAfterCapture('/images/green-movement-bg.jpg');
    }
  };

  const handlePhoneDemoSync = () => {
    if (!beforePhoto) {
      simulateSlotPhoto('before');
    } else if (!afterPhoto) {
      simulateSlotPhoto('after');
    } else {
      simulateSlotPhoto(targetSlot);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[15.5px] font-extrabold text-[#0c2620]">
          <Camera className="h-5 w-5 text-[#15803d]" strokeWidth={2.5} />
          <span>Upload Cleanup Proof (Before &amp; After)</span>
        </h3>

        <div className="flex items-center gap-1.5">
          {gps.status === 'verified' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#a7e3ba] bg-[#e6f9eb] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
              <Check className="h-3 w-3 text-[#15803d]" strokeWidth={3} />
              GPS {gps.distanceM}m {gps.isDemo ? '(Demo)' : 'Verified'}
            </span>
          ) : gps.status === 'checking' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1]">
              <Navigation className="h-3 w-3 animate-pulse" /> Checking GPS...
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={checkGps}
                className="rounded-full bg-[#127a34] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0c5624]"
              >
                Verify GPS
              </button>
              <button
                type="button"
                onClick={() => onGpsChange({ status: 'verified', distanceM: 18, isDemo: true })}
                className="rounded-full border border-[#a7d6b8] bg-[#eefaf1] px-2.5 py-1 text-[10.5px] font-bold text-[#14532d] hover:bg-[#dcfce7]"
              >
                Demo 18 m
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dashed Emerald Capture Area */}
      <div className="overflow-hidden rounded-[20px] border-2 border-dashed border-[#4da66a] bg-[#f8fdf9] p-4">
        {webcamActive ? (
          <div className="space-y-2.5">
            <p className="text-center text-[12px] font-extrabold text-[#14532d]">
              Capturing: {targetSlot === 'before' ? 'Before Cleanup Photo' : 'After Cleanup Photo'}
            </p>
            {cameraError ? (
              <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3 text-center">
                <p className="text-[12px] font-bold text-[#b91c1c]">{cameraError}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => simulateSlotPhoto(targetSlot)}
                    className="rounded-full bg-[#0f6c30] px-4 py-1.5 text-[11.5px] font-bold text-white"
                  >
                    Use Demo {targetSlot === 'before' ? 'Before' : 'After'} Photo
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-full border border-[#cbd5e1] bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-[#334155]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative h-[160px] overflow-hidden rounded-xl bg-[#0b1f18]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={captureFromWebcam}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6c30] px-5 py-1.5 text-[12px] font-bold text-white"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Capture {targetSlot === 'before' ? 'Before' : 'After'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-full border border-[#cbd5e1] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#334155]"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
            {/* Two Photo Preview Slots */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-7">
              {/* Before Slot */}
              <div className="space-y-1.5">
                <p className="text-center text-[11.5px] font-extrabold text-[#0d2329]">
                  Before Cleanup Photo <span className="text-[#dc2626]">*</span>
                </p>
                {beforePhoto ? (
                  <div className="relative h-[116px] overflow-hidden rounded-xl border-[1.5px] border-[#86d4a4] shadow-sm">
                    <img
                      src={beforePhoto}
                      alt="Before cleanup proof"
                      className="h-full w-full object-cover object-bottom"
                    />
                    <button
                      type="button"
                      onClick={() => startWebcam('before')}
                      className="absolute bottom-1.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-[#14532d] shadow hover:bg-[#e5f8ea]"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Retake</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startWebcam('before')}
                    className="flex h-[116px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#9fd4b2] bg-white text-[#14532d] hover:border-[#16a34a] hover:bg-[#effaf2]"
                  >
                    <Camera className="h-6 w-6 text-[#15803d]" />
                    <span className="text-[11px] font-bold">Capture Before</span>
                  </button>
                )}
              </div>

              {/* After Slot */}
              <div className="space-y-1.5">
                <p className="text-center text-[11.5px] font-extrabold text-[#0d2329]">
                  After Cleanup Photo <span className="text-[#dc2626]">*</span>
                </p>
                {afterPhoto ? (
                  <div className="relative h-[116px] overflow-hidden rounded-xl border-[1.5px] border-[#86d4a4] shadow-sm">
                    <img
                      src={afterPhoto}
                      alt="After cleanup proof"
                      className="h-full w-full object-cover object-right"
                    />
                    <button
                      type="button"
                      onClick={() => startWebcam('after')}
                      className="absolute bottom-1.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-[#14532d] shadow hover:bg-[#e5f8ea]"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Retake</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startWebcam('after')}
                    className="flex h-[116px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#9fd4b2] bg-white text-[#14532d] hover:border-[#16a34a] hover:bg-[#effaf2]"
                  >
                    <Camera className="h-6 w-6 text-[#15803d]" />
                    <span className="text-[11px] font-bold">Capture After</span>
                  </button>
                )}
              </div>
            </div>

            {/* Capture Controls: Use Webcam OR Snap on Phone */}
            <div className="flex flex-col items-center gap-2.5 border-t border-[#d8ece0] pt-3 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
              <button
                type="button"
                onClick={() => startWebcam(!beforePhoto ? 'before' : 'after')}
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-4 text-[12.5px] font-extrabold text-white shadow-sm hover:brightness-105"
              >
                <Camera className="h-4 w-4" />
                <span>Use Webcam</span>
              </button>

              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#64748b]">
                OR
              </span>

              <div className="flex w-full items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePhoneDemoSync}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#dff6e6] px-3 py-2 text-[11.5px] font-extrabold text-[#14532d] ring-1 ring-[#b7dec4] hover:bg-[#ccf2d6]"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#15803d]" />
                  <span>Snap on Phone</span>
                </button>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#b7dec4] bg-white p-1">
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
                    <rect x="44" y="12" width="10" height="10" fill="#0d2329" />
                    <rect x="42" y="42" width="18" height="12" fill="#15803d" />
                    <rect x="66" y="44" width="18" height="10" fill="#0d2329" />
                    <rect x="46" y="66" width="12" height="16" fill="#0d2329" />
                    <rect x="66" y="68" width="20" height="12" fill="#15803d" />
                  </svg>
                </div>
              </div>
              <p className="text-center text-[10px] font-medium text-[#526c70]">
                Demo QR sync fills the next missing photo slot.
              </p>
            </div>
          </div>
        )}

        {/* Auto-attach & Gallery Disabled Notice */}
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
  );
}
