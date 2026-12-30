import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Hand,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Recycle,
  ShieldCheck,
  Sprout,
  Trophy,
  Users,
  Waves,
  X,
} from 'lucide-react';
import ContributorAvatar from './ContributorAvatar';
import LiveCheckInModal from './LiveCheckInModal';

export interface CleanupRoleOption {
  id: 'collector' | 'segregator' | 'documenter';
  title: string;
  description: string;
  points: number;
}

export const CLEANUP_ROLES: CleanupRoleOption[] = [
  {
    id: 'collector',
    title: 'Shoreline Waste Collection',
    description: 'Collect & bag plastic waste along Sector A',
    points: 150,
  },
  {
    id: 'segregator',
    title: 'Segregator & Weigh-In',
    description: 'Sort recyclables & log batch weights',
    points: 150,
  },
  {
    id: 'documenter',
    title: 'Before/After Documenter',
    description: 'Capture geo-tagged audit proof',
    points: 175,
  },
];

const VOLUNTEER_AVATARS = ['arjun', 'priya', 'rohan', 'simran', 'kunal'];

function RoleIcon({ id }: { id: CleanupRoleOption['id'] }) {
  if (id === 'collector') return <Hand className="h-6 w-6 fill-[#15803d]/18" strokeWidth={2.4} />;
  if (id === 'segregator') return <Recycle className="h-6 w-6" strokeWidth={2.5} />;
  return <Camera className="h-6 w-6 fill-[#15803d]/18" strokeWidth={2.4} />;
}

interface CleanupSquadModalProps {
  open: boolean;
  onClose: () => void;
  hasJoined?: boolean;
  onJoinSquad?: (role: CleanupRoleOption) => void;
  onCheckInComplete?: (role: CleanupRoleOption) => void;
}

/**
 * Reusable Yamuna Lake Cleanup Squad Modal.
 * Used identically from both HomeDashboardPage and ExploreOpportunitiesPage.
 * Pure frontend mock state — supports role selection, Live Check-In flow,
 * Escape/backdrop/Cancel/X dismissal, and body scroll locking.
 */
export default function CleanupSquadModal({
  open,
  onClose,
  hasJoined = false,
  onJoinSquad,
  onCheckInComplete,
}: CleanupSquadModalProps) {
  const [selectedRoleId, setSelectedRoleId] = useState<CleanupRoleOption['id']>('collector');
  const [view, setView] = useState<'details' | 'joined'>('details');
  const [liveCheckInOpen, setLiveCheckInOpen] = useState(false);

  const selectedRole =
    CLEANUP_ROLES.find((r) => r.id === selectedRoleId) ?? CLEANUP_ROLES[0];
  const joinedCount = 18 + (hasJoined || view === 'joined' ? 1 : 0);
  const spotsLeft = Math.max(0, 25 - joinedCount);
  const extraCount = 13 + (hasJoined || view === 'joined' ? 1 : 0);

  // Reset transient modal view whenever reopened
  useEffect(() => {
    if (open) {
      setView(hasJoined ? 'joined' : 'details');
      setLiveCheckInOpen(false);
    } else {
      setLiveCheckInOpen(false);
    }
  }, [open, hasJoined]);

  // Prevent background scrolling & handle Escape key while open
  useEffect(() => {
    if (!open || liveCheckInOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, liveCheckInOpen, onClose]);

  const handleJoinClick = () => {
    onJoinSquad?.(selectedRole);
    setView('joined');
  };

  return (
    <>
    <AnimatePresence>
      {open && !liveCheckInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
          role="presentation"
        >
          {/* Dimmed translucent backdrop with subtle blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#051d13]/60 backdrop-blur-[4px]"
            aria-hidden="true"
          />

          {/* Modal Dialog — fits completely in ONE desktop view with zero scrollbar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cleanup-squad-title"
            className="relative z-10 flex max-h-[94vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-[24px] border border-white/95 bg-white shadow-[0_36px_90px_-16px_rgba(4,28,18,0.52)] sm:rounded-[28px] lg:h-[min(740px,93vh)]"
          >
            {/* Close X Button */}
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
                    src="/images/opp-lake-cleanup.jpg"
                    alt="Yamuna Lake shoreline"
                    className="h-[64px] w-[64px] shrink-0 rounded-[16px] border border-[#dcebe2] object-cover object-bottom shadow-md sm:h-[82px] sm:w-[82px] xl:h-[94px] xl:w-[94px]"
                  />
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d7effb] px-3 py-0.5 text-[11.5px] font-extrabold text-[#0c4a6e] sm:text-[12.5px]">
                      <Waves className="h-3.5 w-3.5 text-[#0284c7]" strokeWidth={2.5} />
                      <span>Community Cleanup Drive</span>
                    </span>

                    <h2
                      id="cleanup-squad-title"
                      className="mt-1 flex flex-wrap items-center gap-1.5 text-[22px] font-black leading-tight tracking-[-0.025em] text-[#091f24] sm:text-[28px] xl:text-[34px]"
                    >
                      <span>Yamuna Lake Cleanup</span>
                      <Sprout
                        className="h-6 w-6 fill-[#4ade80] text-[#15803d] sm:h-7 sm:w-7 xl:h-8 xl:w-8"
                        strokeWidth={2.3}
                      />
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#355156] sm:text-[13.5px]">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1a3136]">
                        <MapPin className="h-3.5 w-3.5 text-[#1f3b40]" strokeWidth={2.5} />
                        Wazirabad, Delhi
                      </span>
                      <span className="text-[#94a3b8]">&bull;</span>
                      <span>
                        Organized by{' '}
                        <strong className="font-extrabold text-[#0f7a34]">@RohanVerma</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e4f7ea] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
                        <ShieldCheck className="h-3 w-3 text-[#15803d]" />
                        Verified NGO Lead
                      </span>
                    </div>
                  </div>
                </div>

                {/* Golden EcoPoints Reward Badge */}
                <div className="shrink-0 self-start sm:self-center">
                  <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#efbe40] bg-gradient-to-r from-[#ffeda6] via-[#ffe070] to-[#f8c842] px-4 py-2 text-[15px] font-black text-[#472c00] shadow-[0_8px_20px_-6px_rgba(202,138,4,0.48)] sm:px-5 sm:py-2.5 sm:text-[18px]">
                    <Trophy className="h-5 w-5 text-[#92400e]" strokeWidth={2.5} />
                    <span>+{selectedRole.points} EcoPoints</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BODY — Zero scroll on desktop; scrollable only on mobile/compact screens */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 sm:px-7 sm:pb-4 lg:overflow-hidden">
              <AnimatePresence mode="wait">
                {view === 'details' && (
                  <motion.div
                    key="squad-details"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5"
                  >
                    {/* LEFT SECTION — Event Details */}
                    <div className="flex min-h-0 flex-col gap-3 lg:col-span-6 lg:h-full">
                      {/* Soft mint details summary card */}
                      <div className="shrink-0 space-y-2.5 rounded-[20px] border border-[#c6e8d0] bg-[#ecfaef] p-4 xl:space-y-3 xl:p-5">
                        <div className="flex items-center gap-2.5 text-[15px] font-extrabold text-[#0c2620] sm:text-[16.5px] xl:text-[18px]">
                          <Calendar className="h-5 w-5 shrink-0 text-[#15803d]" strokeWidth={2.5} />
                          <span>Sunday, 28 Dec &bull; 7:30 AM – 10:30 AM</span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5 text-[14.5px] font-semibold text-[#17362e] sm:text-[16px]">
                            <Users className="h-5 w-5 shrink-0 text-[#15803d]" strokeWidth={2.5} />
                            <span>
                              <strong className="font-black text-[#092b1d]">
                                {joinedCount} / 25
                              </strong>{' '}
                              Volunteers Joined{' '}
                              <span className="font-medium text-[#31544a]">
                                ({spotsLeft} spots left)
                              </span>
                            </span>
                          </div>

                          {/* Overlapping Volunteer Avatars */}
                          <div className="flex items-center pl-7">
                            <div className="flex items-center -space-x-2">
                              {VOLUNTEER_AVATARS.map((id) => (
                                <ContributorAvatar
                                  key={id}
                                  id={id}
                                  size="md"
                                  ringClass="ring-white"
                                />
                              ))}
                              <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#d2f3dc] text-[13px] font-extrabold text-[#14532d] shadow-sm">
                                +{extraCount}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 text-[14.5px] font-semibold text-[#17362e] sm:text-[16px]">
                          <Recycle className="h-5 w-5 shrink-0 text-[#15803d]" strokeWidth={2.5} />
                          <span>
                            Target: Clear{' '}
                            <strong className="font-black text-[#15803d]">150 kg</strong>{' '}
                            shoreline plastic
                          </span>
                        </div>
                      </div>

                      {/* Photo + Meeting Point Map — flexibly fill remaining left height */}
                      <div className="grid min-h-[168px] flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:min-h-0">
                        {/* Wazirabad Shoreline Zone Photograph */}
                        <div className="relative h-[170px] overflow-hidden rounded-[20px] border border-[#cde4d5] shadow-md sm:h-full">
                          <img
                            src="/images/opp-lake-cleanup.jpg"
                            alt="Wazirabad Shoreline Zone"
                            className="h-full w-full object-cover object-bottom"
                          />
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-center">
                            <span className="inline-flex max-w-full items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-[11.5px] font-extrabold text-[#0d2329] shadow-md backdrop-blur-sm">
                              <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                              <span className="truncate">Wazirabad Shoreline Zone</span>
                            </span>
                          </div>
                        </div>

                        {/* Meeting Point Map Card */}
                        <div className="relative h-[170px] overflow-hidden rounded-[20px] border border-[#c6e2cf] bg-[#eaf5ee] shadow-md sm:h-full">
                          <svg
                            viewBox="0 0 260 180"
                            className="absolute inset-0 h-full w-full"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <defs>
                              <pattern
                                id="meetGrid"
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
                            <rect width="260" height="180" fill="url(#meetGrid)" />
                            {/* Park lawn strip */}
                            <path d="M 0 110 Q 130 65 260 125 L 260 180 L 0 180 Z" fill="#c7f0ce" opacity="0.7" />
                            {/* River */}
                            <path
                              d="M 0 126 Q 135 80 260 138"
                              fill="none"
                              stroke="#93d5f8"
                              strokeWidth="22"
                              opacity="0.72"
                            />
                            {/* Roads */}
                            <path d="M 48 0 L 122 180" fill="none" stroke="#ffffff" strokeWidth="7" />
                            <path d="M 192 0 L 155 180" fill="none" stroke="#ffffff" strokeWidth="6" />
                            <path d="M 0 58 L 260 44" fill="none" stroke="#ffffff" strokeWidth="6" />
                          </svg>

                          {/* Prominent green meeting pin */}
                          <div className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
                            <span className="absolute -inset-3 animate-ping rounded-full bg-[#22c55e]/35" />
                            <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#22a447] text-white shadow-[0_8px_20px_-4px_rgba(22,163,74,0.65)] ring-4 ring-white/95 xl:h-14 xl:w-14">
                              <MapPin className="h-6 w-6 fill-white/25 xl:h-7 xl:w-7" strokeWidth={2.5} />
                            </div>
                          </div>

                          <div className="absolute bottom-2.5 left-2.5 right-2.5">
                            <div className="flex items-center gap-2 rounded-xl border border-[#dcebe2] bg-white/95 px-2.5 py-2 shadow-md backdrop-blur-sm">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                                <MapPin className="h-4 w-4 fill-[#15803d]/15" strokeWidth={2.5} />
                              </span>
                              <div className="min-w-0 leading-tight">
                                <p className="text-[11.5px] font-extrabold text-[#0d2329]">
                                  Meeting Point:
                                </p>
                                <p className="truncate text-[11px] font-semibold text-[#355156]">
                                  Ghat Gate 2, Wazirabad
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT SECTION — Join Squad & Select Your Role */}
                    <div className="flex min-h-0 flex-col justify-between gap-3 lg:col-span-6 lg:h-full">
                      <div className="flex min-h-0 flex-col gap-2.5">
                        <h3 className="flex shrink-0 items-center gap-2 text-[17.5px] font-extrabold text-[#091f24] sm:text-[20px]">
                          <Leaf
                            className="h-5 w-5 fill-[#22c55e] text-[#15803d]"
                            strokeWidth={2.3}
                          />
                          <span>Join Squad &amp; Select Your Role</span>
                        </h3>

                        <div className="space-y-2.5">
                          {CLEANUP_ROLES.map((role) => {
                            const active = selectedRoleId === role.id;
                            return (
                              <button
                                key={role.id}
                                type="button"
                                onClick={() => setSelectedRoleId(role.id)}
                                role="radio"
                                aria-checked={active}
                                className={`flex w-full items-center justify-between gap-3 rounded-[18px] border px-4 py-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] xl:py-3.5 ${
                                  active
                                    ? 'border-2 border-[#16803c] bg-[#eefcf2] shadow-[0_8px_20px_-12px_rgba(22,128,60,0.48)]'
                                    : 'border-[1.5px] border-[#d3e3d9] bg-white hover:border-[#8fd1a3] hover:bg-[#f8fcf9]'
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  {/* Radio indicator */}
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                                      active
                                        ? 'border-[#15803d] bg-white'
                                        : 'border-[#94a3b8] bg-white'
                                    }`}
                                  >
                                    {active && (
                                      <span className="h-2.5 w-2.5 rounded-full bg-[#15803d]" />
                                    )}
                                  </span>

                                  {/* Bold green icon badge */}
                                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#dff6e6] text-[#15803d] shadow-sm xl:h-12 xl:w-12">
                                    <RoleIcon id={role.id} />
                                  </span>

                                  <div className="min-w-0 leading-tight">
                                    <p className="text-[14.5px] font-extrabold text-[#0d2329] sm:text-[16px]">
                                      {role.title}
                                    </p>
                                    <p className="mt-0.5 text-[11.5px] font-medium text-[#425e63] sm:text-[12.5px]">
                                      {role.description}
                                    </p>
                                  </div>
                                </div>

                                <span
                                  className={`shrink-0 rounded-full px-3 py-1 text-[12.5px] font-extrabold sm:px-3.5 sm:text-[13.5px] ${
                                    active
                                      ? 'bg-[#cef3d8] text-[#0c5624]'
                                      : 'bg-[#e6f6ec] text-[#14532d]'
                                  }`}
                                >
                                  +{role.points} EP
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Essentials Checklist */}
                      <div className="shrink-0 border-t border-[#e2efe6] pt-3">
                        <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-[#091f24] sm:text-[18px]">
                          <ClipboardCheck
                            className="h-5 w-5 text-[#15803d]"
                            strokeWidth={2.5}
                          />
                          <span>Essentials Checklist</span>
                        </h3>

                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce4d5] bg-[#f1faf4] px-3.5 py-1.5 text-[12px] font-bold text-[#143528] sm:text-[13px]">
                            <Check className="h-4 w-4 text-[#15803d]" strokeWidth={2.8} />
                            <span>Gloves &amp; Bags Provided</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce4d5] bg-[#f1faf4] px-3.5 py-1.5 text-[12px] font-bold text-[#143528] sm:text-[13px]">
                            <Droplets
                              className="h-4 w-4 fill-[#38bdf8] text-[#0284c7]"
                              strokeWidth={2.2}
                            />
                            <span>Bring Reusable Bottle</span>
                          </span>
                          <span className="inline-flex w-full items-center gap-1.5 rounded-full border border-[#bfe3cb] bg-[#e6f7ea] px-3.5 py-2 text-[12px] font-bold text-[#14532d] sm:text-[13px]">
                            <MapPin
                              className="h-4 w-4 shrink-0 fill-[#15803d]/20 text-[#15803d]"
                              strokeWidth={2.4}
                            />
                            <span>On-Site GPS Check-In Required for EP</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {view === 'joined' && (
                  <motion.div
                    key="squad-joined"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center rounded-3xl border border-[#ccebd5] bg-[#f2fbf5] px-6 py-9 text-center"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d] shadow-sm ring-4 ring-white">
                      <CheckCircle2 className="h-9 w-9" strokeWidth={2.5} />
                    </div>
                    <h3 className="mt-4 text-[24px] font-extrabold text-[#0c2620]">
                      You&apos;re in the Cleanup Squad!
                    </h3>
                    <p className="mt-1.5 max-w-[500px] text-[14px] text-[#3e5c54]">
                      Confirmed as <strong className="text-[#0f6c30]">{selectedRole.title}</strong>{' '}
                      for <strong>Yamuna Lake Cleanup</strong> (Sunday, 28 Dec &bull; 7:30 AM).
                      Potential reward: <strong>+{selectedRole.points} EP</strong> upon verified
                      check-in.
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bce3c8] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#14532d]">
                        <Users className="h-4 w-4 text-[#15803d]" />
                        {joinedCount} / 25 Volunteers Joined
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bce3c8] bg-white px-4 py-1.5 text-[12.5px] font-bold text-[#14532d]">
                        <MapPin className="h-4 w-4 text-[#15803d]" />
                        Ghat Gate 2, Wazirabad
                      </span>
                    </div>

                    <p className="mt-4 text-[11.5px] font-medium text-[#526c70]">
                      Frontend demo state updated — no backend database record was created.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* FOOTER ACTIONS — Always visible */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#e5efe8] bg-white px-5 py-2.5 sm:px-7 sm:py-3.5">
              <button
                type="button"
                onClick={() => setLiveCheckInOpen(true)}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#0f6c30] transition-colors hover:text-[#084c1f] sm:text-[15px]"
              >
                <MapPin className="h-4 w-4 shrink-0 fill-[#15803d]/15 sm:h-5 sm:w-5" strokeWidth={2.5} />
                <span className="underline underline-offset-4">
                  Already on-site? Live Check-In
                </span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
              </button>

              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-4 py-2 text-[14px] font-extrabold text-[#163322] transition-colors hover:bg-[#f1f6f3] sm:text-[15.5px]"
                >
                  {view === 'joined' ? 'Close' : 'Cancel'}
                </button>

                {view === 'details' && (
                  <button
                    type="button"
                    onClick={handleJoinClick}
                    className="group inline-flex h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-6 text-[14.5px] font-extrabold text-white shadow-[0_12px_24px_-8px_rgba(12,94,39,0.55)] transition-all hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 sm:h-[48px] sm:px-8 sm:text-[16px]"
                  >
                    <span>Join Cleanup Squad</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 sm:h-5 sm:w-5" strokeWidth={2.6} />
                  </button>
                )}

                {view === 'joined' && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-7 text-[14.5px] font-extrabold text-white shadow-[0_12px_24px_-8px_rgba(12,94,39,0.55)] transition-all hover:-translate-y-0.5 sm:h-[48px] sm:px-8 sm:text-[16px]"
                  >
                    <span>Done</span>
                    <Check className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.8} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    {/* Connected Live Check-In Modal (preserves selected volunteer role!) */}
    <LiveCheckInModal
      open={open && liveCheckInOpen}
      initialRoleId={selectedRoleId}
      onBack={() => setLiveCheckInOpen(false)}
      onClose={() => {
        setLiveCheckInOpen(false);
        onClose();
      }}
      onCheckInConfirmed={({ role }) => {
        onCheckInComplete?.(role);
      }}
    />
    </>
  );
}
