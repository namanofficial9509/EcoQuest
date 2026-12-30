import { CheckCircle2, Clock, Recycle } from 'lucide-react';

interface CleanupProgressCardProps {
  progressPct: number;
  checkedIn: boolean;
  submitted: boolean;
  onStartCheckIn?: () => void;
}

/** Left Column Card A: Your Cleanup Progress. */
export default function CleanupProgressCard({
  progressPct,
  checkedIn,
  submitted,
  onStartCheckIn,
}: CleanupProgressCardProps) {
  return (
    <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.18)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
            <Recycle className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <div>
            <h2 className="text-[17px] font-extrabold leading-tight text-[#0c2620]">
              Your Cleanup Progress
            </h2>
            <p className="text-[12px] font-medium text-[#4a656a]">
              Target: Clear <strong className="text-[#0c2620]">150 kg</strong> shoreline plastic
            </p>
          </div>
        </div>

        <span className="text-[18px] font-black text-[#127a34]">{progressPct}%</span>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#e3ece7]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            submitted
              ? 'bg-gradient-to-r from-[#f59e0b] to-[#d97706]'
              : 'bg-gradient-to-r from-[#22a839] to-[#127a34]'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
        />
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        {submitted ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fcd34d] bg-[#fef9c3] px-3 py-1 text-[12px] font-extrabold text-[#854d0e]">
            <Clock className="h-3.5 w-3.5 text-[#b45309]" />
            <span>Contribution Pending Verification</span>
          </span>
        ) : checkedIn ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a7e3ba] bg-[#e6f9eb] px-3 py-1 text-[12px] font-extrabold text-[#14532d]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d]" strokeWidth={2.6} />
            <span>Check-In Completed &bull; Ready to submit</span>
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fcd34d] bg-[#fef9c3] px-3 py-1 text-[12px] font-extrabold text-[#854d0e]">
              <Clock className="h-3.5 w-3.5 text-[#b45309]" />
              <span>Check-In Required</span>
            </span>
            {onStartCheckIn && (
              <button
                type="button"
                onClick={onStartCheckIn}
                className="text-[12px] font-bold text-[#0f6c30] underline underline-offset-4 hover:text-[#084c1f]"
              >
                Open Live Check-In
              </button>
            )}
          </div>
        )}

        <span className="text-[11px] font-medium text-[#5e777c]">Illustrative event progress</span>
      </div>
    </section>
  );
}
