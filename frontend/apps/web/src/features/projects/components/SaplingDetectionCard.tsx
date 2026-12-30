import { Gift } from 'lucide-react';

interface SaplingDetectionCardProps {
  hasPhoto: boolean;
}

/**
 * AI Sapling Detection assisted estimate card.
 * Clearly communicates that AI detection is an assisted estimate, not final proof.
 */
export default function SaplingDetectionCard({ hasPhoto }: SaplingDetectionCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#c6e8d0] bg-[#eefaf1] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        {/* Friendly distinctive emerald robot badge */}
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-[#bce3c8]">
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <path d="M24 12 V5" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="24" cy="4.5" r="2.8" fill="#22c55e" />
            <rect x="8" y="13" width="32" height="24" rx="9" fill="#15803d" />
            <rect x="13" y="18" width="22" height="14" rx="5" fill="#ecfdf5" />
            <circle cx="19.5" cy="25" r="2.6" fill="#127a34" />
            <circle cx="28.5" cy="25" r="2.6" fill="#127a34" />
            <path
              d="M20 29.2 Q24 31.6 28 29.2"
              stroke="#15803d"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </span>

        <div className="leading-snug">
          <p className="text-[13.5px] font-extrabold text-[#0c2620]">
            AI Auto-Count:{' '}
            <span className="text-[#127a34]">
              {hasPhoto ? '2 New Saplings Detected' : 'Awaiting Live Photo'}
            </span>
          </p>
          <p className="text-[12px] font-semibold text-[#3e5c54]">
            {hasPhoto
              ? '96% Confidence • Assisted estimate (not final proof)'
              : 'Capture a live photo for assisted sapling count'}
          </p>
        </div>
      </div>

      {/* Potential Reward Pill (NOT credited yet) */}
      <div className="shrink-0 rounded-xl border border-[#b9e6c7] bg-white px-3.5 py-2 text-center shadow-sm">
        <p className="flex items-center justify-center gap-1 text-[10.5px] font-bold text-[#355156]">
          <Gift className="h-3.5 w-3.5 text-[#15803d]" />
          <span>Potential Reward</span>
        </p>
        <p className="text-[17px] font-black leading-tight text-[#127a34]">+200 EP</p>
      </div>
    </div>
  );
}
