import {
  AlertTriangle,
  Check,
  Droplets,
  Flag,
  ImageOff,
  MapPin,
  Maximize2,
  ShieldCheck,
} from 'lucide-react';
import ContributorAvatar from '../../dashboard/components/ContributorAvatar';
import type { ContributorRecord } from '../data/plantationManagementData';

interface ContributorCardProps {
  contributor: ContributorRecord;
  onConfirmWork: (contributor: ContributorRecord) => void;
  onReportNoShow: (contributor: ContributorRecord) => void;
  onPreviewEvidence: (contributor: ContributorRecord) => void;
}

/** Individual contributor verification card inside the Contributor Roster. */
export default function ContributorCard({
  contributor,
  onConfirmWork,
  onReportNoShow,
  onPreviewEvidence,
}: ContributorCardProps) {
  const isWatering = contributor.role === 'Watering Crew';

  return (
    <article className="flex flex-col gap-3.5 rounded-[20px] border-[1.5px] border-[#d3e6da] bg-white p-4 shadow-[0_8px_20px_-14px_rgba(10,60,34,0.18)] transition-all hover:border-[#a7d6b8] sm:flex-row sm:items-center">
      {/* Left: Avatar & Contributor Details */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <ContributorAvatar id={contributor.avatarId} size="lg" ringClass="ring-[#e6f7eb]" />

        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-extrabold leading-tight text-[#0d2329]">
            {contributor.name}
          </h3>

          <span
            className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              isWatering
                ? 'bg-[#e0f2fe] text-[#0369a1]'
                : 'bg-[#dcfce7] text-[#14532d]'
            }`}
          >
            {isWatering ? (
              <Droplets className="h-3 w-3 fill-[#38bdf8] text-[#0284c7]" />
            ) : (
              <ShieldCheck className="h-3 w-3 text-[#15803d]" />
            )}
            <span>{contributor.role}</span>
          </span>

          {contributor.status === 'missing_proof' || contributor.status === 'no_show' ? (
            <p className="mt-1.5 flex items-center gap-1 text-[11.5px] font-semibold text-[#c2410c]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#ea580c]" />
              <span>
                {contributor.summary} &bull; {contributor.statusNote}
              </span>
            </p>
          ) : (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11.5px] font-semibold text-[#3e5c54]">
              <span>{contributor.summary}</span>
              <span className="text-[#94a3b8]">&bull;</span>
              <span className="inline-flex items-center gap-0.5 font-bold text-[#15803d]">
                <MapPin className="h-3 w-3" />
                {contributor.gpsLabel}
              </span>
              <span className="text-[#94a3b8]">&bull;</span>
              <span>{contributor.timeLabel}</span>
            </p>
          )}
        </div>
      </div>

      {/* Middle: Evidence Thumbnail OR No Proof Placeholder */}
      <div className="shrink-0">
        {contributor.evidenceImage ? (
          <button
            type="button"
            onClick={() => onPreviewEvidence(contributor)}
            aria-label={`Preview evidence photo from ${contributor.name}`}
            className="group relative h-[76px] w-full overflow-hidden rounded-xl border border-[#cde4d5] shadow-sm sm:w-[116px]"
          >
            <img
              src={contributor.evidenceImage}
              alt={contributor.evidenceAlt || contributor.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-black/60 text-white backdrop-blur-sm">
              <Maximize2 className="h-3 w-3" />
            </span>
          </button>
        ) : (
          <div className="flex h-[76px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-[#dce6df] bg-[#eff3f0] text-[#526c70] sm:w-[116px]">
            <ImageOff className="h-5 w-5 text-[#64748b]" />
            <span className="text-[11px] font-bold">No Proof Yet</span>
          </div>
        )}
      </div>

      {/* Right: Status / Actions */}
      <div className="flex shrink-0 flex-row items-center gap-2 sm:w-[152px] sm:flex-col sm:items-stretch sm:justify-center">
        {contributor.status === 'confirmed' && (
          <span className="inline-flex h-12 w-full flex-col items-center justify-center rounded-2xl border border-[#a7e3ba] bg-[#e6f9eb] px-3 text-center leading-tight text-[#14532d]">
            <span className="inline-flex items-center gap-1 text-[12.5px] font-extrabold">
              <Check className="h-3.5 w-3.5 text-[#15803d]" strokeWidth={3} />
              <span>Confirmed</span>
            </span>
            <span className="text-[11px] font-bold text-[#15803d]">
              (+{contributor.rewardPoints} EP)
            </span>
          </span>
        )}

        {contributor.status === 'needs_signoff' && (
          <>
            <button
              type="button"
              onClick={() => onConfirmWork(contributor)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full bg-gradient-to-b from-[#178a35] to-[#0a5a24] px-3.5 text-[12px] font-extrabold text-white shadow-sm transition-all hover:brightness-105 sm:flex-none"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
              <span>Confirm Work</span>
            </button>
            <button
              type="button"
              onClick={() => onReportNoShow(contributor)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full border-[1.5px] border-[#f0a5a5] bg-white px-3.5 text-[12px] font-bold text-[#b91c1c] transition-colors hover:bg-[#fef2f2] sm:flex-none"
            >
              <Flag className="h-3 w-3" />
              <span>Report No-Show</span>
            </button>
          </>
        )}

        {contributor.status === 'missing_proof' && (
          <button
            type="button"
            onClick={() => onReportNoShow(contributor)}
            className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-full border-[1.5px] border-[#f0a5a5] bg-white px-3.5 text-[12px] font-bold text-[#b91c1c] transition-colors hover:bg-[#fef2f2]"
          >
            <Flag className="h-3 w-3" />
            <span>Report No-Show</span>
          </button>
        )}

        {contributor.status === 'no_show' && (
          <span className="inline-flex h-11 w-full items-center justify-center gap-1 rounded-2xl border border-[#fecaca] bg-[#fee2e2] px-3 text-[12px] font-extrabold text-[#991b1b]">
            <Flag className="h-3.5 w-3.5" />
            <span>No-Show Reported</span>
          </span>
        )}
      </div>
    </article>
  );
}
