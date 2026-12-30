import { Leaf, Trees } from 'lucide-react';

/** Environmental Impact card with clearly labeled illustrative CO₂ estimate. */
export default function EnvironmentalImpactCard() {
  return (
    <section className="flex items-center justify-between gap-3 rounded-[22px] border-[1.5px] border-[#b7dec4] bg-gradient-to-r from-[#eefaf1] to-white p-4 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.22)] sm:p-5">
      <div>
        <h2 className="flex items-center gap-1.5 text-[14.5px] font-extrabold text-[#0d2329]">
          <Leaf className="h-4 w-4 fill-[#22c55e] text-[#15803d]" />
          <span>Environmental Impact</span>
        </h2>
        <p className="mt-1 text-[20px] font-black leading-tight text-[#0d2329]">
          &approx; 64 kg CO₂ Reduced
        </p>
        <p className="mt-1 text-[11.5px] leading-snug text-[#4a656a]">
          Illustrative estimate equal to the annual absorption of ~3 mature trees.
        </p>
      </div>

      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#15803d] shadow-sm">
        <Trees className="h-9 w-9 fill-[#4ade80]/30" strokeWidth={2.2} />
      </span>
    </section>
  );
}
