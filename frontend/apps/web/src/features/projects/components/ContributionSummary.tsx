import { ArrowRight, CheckCircle2, Clock, Trophy } from 'lucide-react';
import type { ProofGpsState } from './LiveCameraProof';

interface ContributionSummaryProps {
  totalKg: number;
  recyclableKg: number;
  organicKg: number;
  nonRecyclableKg: number;
  hasBeforePhoto: boolean;
  hasAfterPhoto: boolean;
  gps: ProofGpsState;
  canSubmit: boolean;
  submitted: boolean;
  onSubmit: () => void;
}

/** Bottom full-width submission summary panel with breakdown, evidence status, reward & CTA. */
export default function ContributionSummary({
  totalKg,
  recyclableKg,
  organicKg,
  nonRecyclableKg,
  hasBeforePhoto,
  hasAfterPhoto,
  gps,
  canSubmit,
  submitted,
  onSubmit,
}: ContributionSummaryProps) {
  const evidenceComplete = hasBeforePhoto && hasAfterPhoto;

  return (
    <section className="rounded-[22px] border-[1.5px] border-[#9ed4b1] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2)] sm:p-5">
      <div className="flex flex-col items-stretch justify-between gap-4 xl:flex-row xl:items-center">
        {/* Metrics Summary */}
        <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-[#f4fbf6] px-3.5 py-2.5">
            <p className="text-[10.5px] font-bold text-[#4a656a]">Total Waste</p>
            <p className="text-[16px] font-black text-[#0c2620]">{totalKg} kg</p>
            <p className="truncate text-[10px] font-semibold text-[#526c70]">
              {recyclableKg}R &bull; {organicKg}O &bull; {nonRecyclableKg}N
            </p>
          </div>

          <div className="rounded-xl bg-[#f4fbf6] px-3.5 py-2.5">
            <p className="text-[10.5px] font-bold text-[#4a656a]">Before / After Proof</p>
            <p
              className={`mt-0.5 flex items-center gap-1 text-[13px] font-extrabold ${
                evidenceComplete ? 'text-[#15803d]' : 'text-[#b45309]'
              }`}
            >
              {evidenceComplete ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
              <span>
                {hasBeforePhoto && hasAfterPhoto
                  ? '2 / 2 Attached'
                  : `${Number(hasBeforePhoto) + Number(hasAfterPhoto)} / 2 Attached`}
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-[#f4fbf6] px-3.5 py-2.5">
            <p className="text-[10.5px] font-bold text-[#4a656a]">GPS Verification</p>
            <p
              className={`mt-0.5 text-[13px] font-extrabold ${
                gps.status === 'verified' ? 'text-[#15803d]' : 'text-[#b45309]'
              }`}
            >
              {gps.status === 'verified'
                ? `Verified (${gps.distanceM}m)`
                : 'Pending GPS'}
            </p>
          </div>

          <div className="rounded-xl border border-[#f2c44b] bg-[#fef9c3] px-3.5 py-2.5">
            <p className="flex items-center gap-1 text-[10.5px] font-bold text-[#854d0e]">
              <Trophy className="h-3.5 w-3.5 text-[#b45309]" />
              Potential Reward
            </p>
            <p className="text-[16px] font-black text-[#472c00]">+150 EP</p>
          </div>
        </div>

        {/* Primary Action */}
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitted}
          className={`group inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-extrabold transition-all sm:text-[15.5px] ${
            submitted
              ? 'cursor-default border border-[#a7e3ba] bg-[#dcfce7] text-[#14532d]'
              : canSubmit
                ? 'bg-gradient-to-b from-[#178a35] to-[#0a5a24] text-white shadow-[0_14px_28px_-10px_rgba(12,94,39,0.55)] hover:-translate-y-0.5 hover:brightness-105'
                : 'bg-gradient-to-b from-[#178a35]/85 to-[#0a5a24]/85 text-white/95 opacity-85 hover:opacity-100'
          }`}
        >
          {submitted ? (
            <>
              <CheckCircle2 className="h-5 w-5" />
              <span>Submitted (Pending Verification)</span>
            </>
          ) : (
            <>
              <span>Submit Cleanup Contribution</span>
              <ArrowRight
                className="h-5 w-5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2.6}
              />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
