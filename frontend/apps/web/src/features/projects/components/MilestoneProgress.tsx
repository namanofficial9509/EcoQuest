interface MilestoneProgressProps {
  completed: number;
  total: number;
  pendingVerification?: boolean;
}

/** 5-segment pale-green milestone progress indicator card. */
export default function MilestoneProgress({
  completed,
  total,
  pendingVerification = false,
}: MilestoneProgressProps) {
  const pct = Math.min(100, Math.round((completed / total) * 100));

  return (
    <div className="rounded-2xl border border-[#c6e8d0] bg-[#eefaf1] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[15.5px] font-extrabold text-[#0c2620]">
          Milestone Progress:{' '}
          <span className="text-[#127a34]">
            {completed} / {total} Trees ({pct}%)
          </span>
        </p>
        {pendingVerification && (
          <span className="rounded-full border border-[#fcd34d] bg-[#fef9c3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#854d0e]">
            Pending Verification
          </span>
        )}
      </div>

      <div
        className="mt-3 grid gap-2"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        aria-label={`${completed} of ${total} trees completed`}
      >
        {Array.from({ length: total }).map((_, idx) => {
          const filled = idx < completed;
          const isPending = pendingVerification && idx >= 3;
          return (
            <span
              key={idx}
              className={`h-3.5 rounded-full transition-all duration-300 ${
                isPending
                  ? 'bg-gradient-to-r from-[#f59e0b] to-[#d97706]'
                  : filled
                    ? 'bg-gradient-to-r from-[#1ea446] to-[#127a34]'
                    : 'bg-[#d5e3db]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
