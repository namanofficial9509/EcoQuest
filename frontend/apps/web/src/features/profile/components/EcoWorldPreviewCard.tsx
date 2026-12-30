import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Droplets,
  Globe,
  Megaphone,
  Recycle,
  Trees,
} from 'lucide-react';

/** Scenic preview card linking directly to the existing /app/eco-world experience. */
export default function EcoWorldPreviewCard() {
  return (
    <section className="h-full rounded-[22px] border-[1.5px] border-[#b7dec4] bg-white p-4 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.22)] sm:p-5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
          <Globe className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <h2 className="text-[17.5px] font-black text-[#091f24]">
          My EcoWorld{' '}
          <span className="text-[12px] font-semibold text-[#526c70]">
            (Your Virtual Environmental World)
          </span>
        </h2>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
        {/* Scenic Preview Image */}
        <div className="relative h-[160px] overflow-hidden rounded-2xl border border-[#cde4d5] sm:col-span-7">
          <img
            src="/images/green-movement-bg.jpg"
            alt="My EcoWorld 3D landscape preview"
            className="h-full w-full object-cover object-right"
          />
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-sm">
            <Globe className="h-3 w-3 text-[#86efac]" />
            3D
          </span>
          <Link
            to="/app/eco-world"
            className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#094e27]/95 px-4 py-2 text-[12px] font-extrabold text-white shadow-lg backdrop-blur-sm transition-transform hover:scale-105"
          >
            <span>Explore My EcoWorld</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Summary Counters */}
        <ul className="space-y-2.5 text-[12.5px] font-bold text-[#0d2329] sm:col-span-5">
          <li className="flex items-center gap-2">
            <Trees className="h-4 w-4 shrink-0 text-[#15803d]" />
            <span>
              18 Trees <span className="font-medium text-[#526c70]">(Growing)</span>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Droplets className="h-4 w-4 shrink-0 text-[#0284c7]" />
            <span>
              3 Water Bodies <span className="font-medium text-[#526c70]">(Restored)</span>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Recycle className="h-4 w-4 shrink-0 text-[#16a34a]" />
            <span>
              1 Recycling Hub <span className="font-medium text-[#526c70]">(Level 2)</span>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 shrink-0 text-[#ea580c]" />
            <span>
              1 Awareness Pavilion <span className="font-medium text-[#526c70]">(Active)</span>
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
