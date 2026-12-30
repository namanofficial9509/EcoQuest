import { Flame, Leaf, Recycle } from 'lucide-react';

interface WasteSegregationFieldsProps {
  recyclableKg: number;
  organicKg: number;
  nonRecyclableKg: number;
  onChange: (field: 'recyclable' | 'organic' | 'nonRecyclable', value: number) => void;
}

/** Editable numeric segregation fields for Recyclable, Organic & Non-Recyclable waste (kg). */
export default function WasteSegregationFields({
  recyclableKg,
  organicKg,
  nonRecyclableKg,
  onChange,
}: WasteSegregationFieldsProps) {
  const parse = (raw: string) => {
    const n = parseFloat(raw);
    if (Number.isNaN(n) || n < 0) return 0;
    return Math.min(500, Math.round(n * 10) / 10);
  };

  return (
    <div className="rounded-2xl border border-[#c6e8d0] bg-[#eefaf1] p-3.5">
      <p className="mb-2.5 flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#14532d]">
        <Recycle className="h-4 w-4 text-[#15803d]" strokeWidth={2.5} />
        <span>Waste Segregation (kg)</span>
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {/* Recyclable */}
        <label className="rounded-xl border-[1.5px] border-[#9fd4b2] bg-white p-2.5">
          <span className="flex items-center gap-1 text-[11px] font-extrabold text-[#14532d]">
            <Recycle className="h-3.5 w-3.5 text-[#15803d]" strokeWidth={2.5} />
            Recyclable
          </span>
          <div className="mt-1.5 flex items-center gap-1">
            <input
              type="number"
              min={0}
              max={500}
              step={0.5}
              value={recyclableKg}
              onChange={(e) => onChange('recyclable', parse(e.target.value))}
              className="h-9 w-full rounded-lg border border-[#d2e2d8] bg-[#f7fcf9] px-2 text-center text-[14px] font-black text-[#0d2329] focus:border-[#15803d] focus:bg-white focus:outline-none"
            />
            <span className="text-[11px] font-bold text-[#526c70]">kg</span>
          </div>
        </label>

        {/* Organic */}
        <label className="rounded-xl border-[1.5px] border-[#f4c96b] bg-white p-2.5">
          <span className="flex items-center gap-1 text-[11px] font-extrabold text-[#92400e]">
            <Leaf className="h-3.5 w-3.5 fill-[#fbbf24] text-[#d97706]" strokeWidth={2.2} />
            Organic
          </span>
          <div className="mt-1.5 flex items-center gap-1">
            <input
              type="number"
              min={0}
              max={500}
              step={0.5}
              value={organicKg}
              onChange={(e) => onChange('organic', parse(e.target.value))}
              className="h-9 w-full rounded-lg border border-[#ecd9ae] bg-[#fffcf4] px-2 text-center text-[14px] font-black text-[#0d2329] focus:border-[#d97706] focus:bg-white focus:outline-none"
            />
            <span className="text-[11px] font-bold text-[#526c70]">kg</span>
          </div>
        </label>

        {/* Non-Recyclable */}
        <label className="rounded-xl border-[1.5px] border-[#f3a8a8] bg-white p-2.5">
          <span className="flex items-center gap-1 text-[11px] font-extrabold text-[#991b1b]">
            <Flame className="h-3.5 w-3.5 fill-[#fecaca] text-[#dc2626]" strokeWidth={2.2} />
            Non-Recyclable
          </span>
          <div className="mt-1.5 flex items-center gap-1">
            <input
              type="number"
              min={0}
              max={500}
              step={0.5}
              value={nonRecyclableKg}
              onChange={(e) => onChange('nonRecyclable', parse(e.target.value))}
              className="h-9 w-full rounded-lg border border-[#edc2c2] bg-[#fff9f9] px-2 text-center text-[14px] font-black text-[#0d2329] focus:border-[#dc2626] focus:bg-white focus:outline-none"
            />
            <span className="text-[11px] font-bold text-[#526c70]">kg</span>
          </div>
        </label>
      </div>
    </div>
  );
}
