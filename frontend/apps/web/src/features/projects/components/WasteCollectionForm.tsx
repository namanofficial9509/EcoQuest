import { AlertTriangle, Scale } from 'lucide-react';
import WasteSegregationFields from './WasteSegregationFields';

interface WasteCollectionFormProps {
  totalKg: number;
  recyclableKg: number;
  organicKg: number;
  nonRecyclableKg: number;
  onTotalChange: (val: number) => void;
  onCategoryChange: (field: 'recyclable' | 'organic' | 'nonRecyclable', val: number) => void;
}

/**
 * Total Waste Collected input + auto-calculated Waste Segregation fields
 * with live consistency validation.
 */
export default function WasteCollectionForm({
  totalKg,
  recyclableKg,
  organicKg,
  nonRecyclableKg,
  onTotalChange,
  onCategoryChange,
}: WasteCollectionFormProps) {
  const categorySum = Math.round((recyclableKg + organicKg + nonRecyclableKg) * 10) / 10;
  const isMismatch = Math.abs(totalKg - categorySum) > 0.05;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        {/* Total Waste Collected */}
        <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#cde4d5] bg-[#f7fcf9] p-3.5 xl:col-span-4">
          <p className="text-[12.5px] font-extrabold text-[#0c2620]">Total Waste Collected</p>
          <div className="mt-2.5 flex items-center gap-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
              <Scale className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <input
              type="number"
              min={0}
              max={1500}
              step={0.5}
              aria-label="Total waste collected in kg"
              value={totalKg}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                onTotalChange(Number.isNaN(n) || n < 0 ? 0 : Math.min(1500, n));
              }}
              className={`h-11 w-full rounded-xl border-[1.5px] bg-white px-3 text-center text-[18px] font-black text-[#0d2329] focus:outline-none ${
                isMismatch
                  ? 'border-[#f59e0b] focus:border-[#d97706]'
                  : 'border-[#b7dec4] focus:border-[#15803d]'
              }`}
            />
            <span className="text-[13px] font-extrabold text-[#526c70]">kg</span>
          </div>
          <p className="mt-1.5 text-[10.5px] font-medium text-[#526c70]">
            Category sum: <strong>{categorySum} kg</strong>
          </p>
        </div>

        {/* 3 Segregation Fields */}
        <div className="xl:col-span-8">
          <WasteSegregationFields
            recyclableKg={recyclableKg}
            organicKg={organicKg}
            nonRecyclableKg={nonRecyclableKg}
            onChange={onCategoryChange}
          />
        </div>
      </div>

      {isMismatch && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#fcd34d] bg-[#fef9c3] px-3.5 py-2 text-[12px] font-semibold text-[#854d0e]">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#d97706]" />
            Total ({totalKg} kg) doesn&apos;t match category sum ({categorySum} kg).
          </span>
          <button
            type="button"
            onClick={() => onTotalChange(categorySum)}
            className="rounded-full bg-[#b45309] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#92400e]"
          >
            Sync Total to {categorySum} kg
          </button>
        </div>
      )}
    </div>
  );
}
