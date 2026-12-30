import { Leaf } from 'lucide-react';
import {
  INNOVATION_ZONE_TILES,
  type InnovationCategory,
} from '../data/communityData';

interface EcoInnovationZoneProps {
  onSelectCategory: (cat: Exclude<InnovationCategory, 'All Innovations'>) => void;
}

/** Right-sidebar Eco-Innovation Zone with clickable category image tiles. */
export default function EcoInnovationZone({ onSelectCategory }: EcoInnovationZoneProps) {
  return (
    <section className="rounded-[22px] border border-[#cde8d5] bg-gradient-to-b from-[#f3fcf6] to-white p-4 shadow-eco-card">
      <h2 className="flex items-center gap-1.5 text-[16px] font-extrabold text-[#0d2329]">
        <Leaf className="h-4 w-4 fill-[#22c55e] text-[#15803d]" strokeWidth={2.3} />
        <span>Eco-Innovation Zone</span>
      </h2>
      <p className="mt-0.5 text-[11.5px] leading-snug text-[#4a656a]">
        Discover eco-friendly products and real-world innovations by our community.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-2">
        {INNOVATION_ZONE_TILES.map((tile) => (
          <button
            key={tile.category}
            type="button"
            onClick={() => onSelectCategory(tile.category)}
            className={`group flex flex-col items-center overflow-hidden rounded-2xl border border-[#dcebe2] ${tile.tint} p-2 text-center transition-all hover:-translate-y-0.5 hover:border-[#86d4a4] hover:shadow-md`}
          >
            <img
              src={tile.image}
              alt={tile.category}
              className="h-14 w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="mt-1.5 text-[11px] font-extrabold leading-tight text-[#0d3b26]">
              {tile.category}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
