import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Leaf,
  MapPin,
  Store,
} from 'lucide-react';
import { SAPLING_SUPPLIERS, type SaplingSupplier } from '../data/plantationPlannerData';

interface PlantationRightRailProps {
  target: number;
  speciesName: string;
  onSupplierAction: (supplier: SaplingSupplier) => void;
  onViewAllSuppliers: () => void;
}

/** Right column: EcoQuest AI Assistant card, Nearby Sapling Suppliers, Auto-Generated Tasks. */
export default function PlantationRightRail({
  target,
  speciesName,
  onSupplierAction,
  onViewAllSuppliers,
}: PlantationRightRailProps) {
  const [checkedTasks, setCheckedTasks] = useState<string[]>(['plant']);

  const autoTasks = [
    { id: 'plant', label: `Plant ${target} ${speciesName} Trees`, badge: 'Initiation' },
    { id: 'water', label: 'Water Newly Planted Trees', badge: 'Recurring' },
    { id: 'guards', label: 'Install Tree Guards', badge: 'Setup' },
    { id: 'inspect', label: 'Inspect Tree Growth', badge: 'Every 30 days' },
    { id: 'maintain', label: 'Maintenance & Care', badge: 'Ongoing' },
  ];

  const toggleTask = (id: string) => {
    setCheckedTasks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      {/* EcoQuest AI Assistant Banner Card */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0d5d33] via-[#094726] to-[#06321a] p-4 text-white shadow-[0_16px_32px_-14px_rgba(7,60,38,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-8 h-32 w-32 rounded-full bg-[#4ade80]/25 blur-[32px]"
        />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-extrabold leading-tight">EcoQuest AI Assistant</h2>
            <p className="mt-1 text-[12px] leading-snug text-emerald-100/85">
              Your smart partner for planning high-impact environmental projects.
            </p>
          </div>
          {/* Friendly mini sprout-bot */}
          <svg viewBox="0 0 76 76" className="h-16 w-16 shrink-0" aria-hidden="true">
            <path d="M38 22 V10" stroke="#86efac" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="30" cy="11" rx="9" ry="4.5" transform="rotate(-24 30 11)" fill="#4ade80" />
            <ellipse cx="46" cy="10" rx="9" ry="4.5" transform="rotate(24 46 10)" fill="#86efac" />
            <rect x="12" y="21" width="52" height="36" rx="18" fill="#f8fafc" />
            <rect x="19" y="28" width="38" height="22" rx="11" fill="#0d2329" />
            <circle cx="30" cy="39" r="4" fill="#5eead4" />
            <circle cx="46" cy="39" r="4" fill="#5eead4" />
            <path d="M34 45 Q38 48 42 45" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </section>

      {/* Nearby Sapling Suppliers (Demo sample listings) */}
      <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2),0_2px_8px_rgba(10,62,36,0.05)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 fill-[#22c55e] text-[#14532d]" />
            <h2 className="text-[15.5px] font-extrabold text-[#0d2329]">
              Nearby Sapling Suppliers
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAllSuppliers}
            className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>View All</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-0.5 text-[10.5px] font-medium text-[#5e777c]">
          Illustrative sample suppliers &amp; prices (confirm inventory locally).
        </p>

        <div className="mt-3 space-y-2.5">
          {SAPLING_SUPPLIERS.map((sup) => (
            <div
              key={sup.id}
              className="flex items-center justify-between gap-2.5 rounded-2xl border-[1.5px] border-[#c5e2cf] bg-[#f3fbf6] p-2.5 transition-colors hover:border-[#86c99c] hover:bg-[#eaf9f0]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={sup.image}
                  alt={sup.name}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[12.5px] font-extrabold text-[#0d2329]">
                    {sup.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] font-medium text-[#4a656a]">
                    <MapPin className="h-3 w-3 shrink-0 text-[#16a34a]" />
                    ~{sup.distanceKm} km &bull; {sup.area}
                  </p>
                  <p className="truncate text-[10px] font-semibold text-[#15803d]">
                    {sup.speciesNote}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-[13.5px] font-black leading-none text-[#0d2329]">
                  ₹{sup.samplePrice}
                </p>
                <p className="text-[9.5px] font-medium text-[#5e777c]">per sapling</p>
                <button
                  type="button"
                  onClick={() => onSupplierAction(sup)}
                  className="mt-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#127a34] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0c5624]"
                >
                  <Store className="h-2.5 w-2.5" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Auto-Generated Project Tasks */}
      <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2),0_2px_8px_rgba(10,62,36,0.05)]">
        <div className="flex items-center gap-2 border-b border-[#dfeee4] pb-3">
          <ClipboardCheck className="h-5 w-5 text-[#15803d]" strokeWidth={2.3} />
          <div>
            <h2 className="text-[15.5px] font-extrabold leading-tight text-[#0d2329]">
              Auto-Generated Project Tasks
            </h2>
            <p className="text-[11px] text-[#526c70]">
              These tasks will be created for contributors:
            </p>
          </div>
        </div>

        <ul className="relative mt-4 space-y-3 pl-6">
          {/* Connecting emerald timeline stem */}
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-[10px] top-3 w-0.5 bg-[#86efac]"
          />
          {autoTasks.map((task) => {
            const checked = checkedTasks.includes(task.id);
            return (
              <li key={task.id} className="relative flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={`Toggle task ${task.label}`}
                  className={`absolute -left-6 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                    checked
                      ? 'border-[#16a34a] bg-[#16a34a] text-white'
                      : 'border-[#16a34a] bg-white text-transparent'
                  }`}
                >
                  {checked && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.8} />}
                </button>
                <span
                  className={`text-[12.5px] font-bold ${
                    checked ? 'text-[#0d2329]' : 'text-[#355156]'
                  }`}
                >
                  {task.label}
                </span>
                <span className="shrink-0 rounded-full bg-[#eef8f1] px-2.5 py-0.5 text-[10px] font-bold text-[#14532d]">
                  {task.badge}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
