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

const DEFAULT_COORDS = { lat: 28.5597, lng: 77.2069 };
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

export type ProofGpsState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'verified'; distanceM: number; isDemo: boolean }
  | { status: 'outside'; distanceM: number }
  | { status: 'error'; message: string };

interface LiveCameraProofProps {
  capturedPhoto: string | null;
  photoTimestamp: string | null;
  gps: ProofGpsState;
  onGpsChange: (gps: ProofGpsState) => void;
  onPhotoCaptured: (dataUrl: string, source: 'webcam' | 'phone-demo' | 'webcam-demo') => void;
  onRetake: () => void;
  title?: string;
  targetCoords?: { lat: number; lng: number };
  locationName?: string;
  demoDistanceM?: number;
  demoPhotoUrl?: string;
}

/**
 * Reusable Live Camera Proof capture panel for Plantation & Watering Management.
 * - Real browser webcam preview + capture + retake (with demo fallback).
 * - Snap on Phone QR sync demo interface.
 * - Gallery uploads explicitly disabled.
 * - Real browser geolocation check + clearly labeled Demo distance fallback.
 */
export default function LiveCameraProof({
  capturedPhoto,
  photoTimestamp,
  gps,
  onGpsChange,
  onPhotoCaptured,
  onRetake,
  title = 'Live Camera Proof',
  targetCoords = DEFAULT_COORDS,
  locationName = 'Green Park Community',
  demoDistanceM = 9,
  demoPhotoUrl = '/images/opp-tree-plantation.jpg',
}: LiveCameraProofProps) {
  const [captureMode, setCaptureMode] = useState<'select' | 'webcam'>('select');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<'webcam' | 'phone-demo' | 'webcam-demo' | null>(
    null
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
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
          targetCoords.lat,
          targetCoords.lng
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
    setPhotoSource('webcam');
    onPhotoCaptured(canvas.toDataURL('image/jpeg', 0.85), 'webcam');
    stopCamera();
    setCaptureMode('select');
  };

  const simulatePhoto = (source: 'webcam-demo' | 'phone-demo') => {
    stopCamera();
    setCameraError(null);
    setPhotoSource(source);
    onPhotoCaptured(demoPhotoUrl, source);
    setCaptureMode('select');
  };

  const handleRetake = () => {
    setPhotoSource(null);
    setCameraError(null);
    setCaptureMode('select');
    onRetake();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[15.5px] font-extrabold text-[#0c2620]">
          <Camera className="h-5 w-5 text-[#15803d]" strokeWidth={2.5} />
          <span>{title}</span>
        </h3>

        {/* Inline GPS check status & button */}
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
                onClick={() =>
                  onGpsChange({ status: 'verified', distanceM: demoDistanceM, isDemo: true })
                }
                className="rounded-full border border-[#a7d6b8] bg-[#eefaf1] px-2.5 py-1 text-[10.5px] font-bold text-[#14532d] hover:bg-[#dcfce7]"
              >
                Demo {demoDistanceM} m
              </button>
            </>
          )}
        </div>
      </div>

      {(gps.status === 'outside' || gps.status === 'error') && (
        <p className="text-[11.5px] font-semibold text-[#b45309]">
          {gps.status === 'outside'
            ? `Currently ${gps.distanceM.toLocaleString()} m from ${locationName} (exceeds 500 m check-in zone). Use Demo ${demoDistanceM} m for preview testing.`
            : gps.message}
        </p>
      )}

      {/* Dashed Emerald Capture Box */}
      <div className="overflow-hidden rounded-[20px] border-2 border-dashed border-[#4da66a] bg-[#f8fdf9] p-4">
        {capturedPhoto ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <img
              src={capturedPhoto}
              alt="Captured plantation progress proof"
              className="h-[118px] w-full rounded-xl border border-[#c6e8d0] object-cover sm:w-[178px]"
            />
            <div className="flex-1 space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                {photoSource === 'webcam'
                  ? 'Live Webcam Photo'
                  : photoSource === 'phone-demo'
                    ? 'Phone QR Sync (Demo)'
                    : 'Sample Photo (Demo)'}
              </span>
              <p className="text-[12px] font-medium text-[#425e63]">
                Captured at <strong>{photoTimestamp}</strong>. Ready for AI sapling count and
                verification submission.
              </p>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#9fd4b2] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#14532d] hover:bg-[#e5f8ea]"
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
                <p className="text-[12px] font-bold text-[#b91c1c]">{cameraError}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => simulatePhoto('webcam-demo')}
                    className="rounded-full bg-[#0f6c30] px-4 py-1.5 text-[11.5px] font-bold text-white"
                  >
                    Use Demo Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCaptureMode('select')}
                    className="rounded-full border border-[#cbd5e1] bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-[#334155]"
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="relative h-[132px] overflow-hidden rounded-xl bg-[#0b1f18]">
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6c30] px-4 py-1.5 text-[12px] font-bold text-white"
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
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            {/* Use Webcam */}
            <div className="flex flex-col items-center border-b border-[#dbece1] pb-3.5 text-center sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#15803d] shadow-sm">
                <Camera className="h-7 w-7 fill-[#22c55e]/20" strokeWidth={2.4} />
              </span>
              <button
                type="button"
                onClick={startWebcam}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-5 py-2 text-[13px] font-extrabold text-white shadow-sm hover:brightness-105"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Use Webcam</span>
              </button>
              <p className="mt-1 text-[10.5px] font-medium text-[#526c70]">
                Instant desktop capture
              </p>
            </div>

            {/* Snap on Phone */}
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
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => simulatePhoto('phone-demo')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#dff6e6] px-3 py-1.5 text-[12px] font-extrabold text-[#14532d] ring-1 ring-[#b7dec4] hover:bg-[#ccf2d6]"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#15803d]" />
                  <span>Snap on Phone</span>
                </button>
                <p className="mt-1.5 text-[10.5px] font-medium leading-snug text-[#425e63]">
                  Scan QR for mobile camera + live GPS sync{' '}
                  <span className="text-[#15803d]">(demo)</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Auto-Attach & Gallery Disabled Banner */}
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
