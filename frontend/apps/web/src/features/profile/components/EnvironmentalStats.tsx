import { Droplets, Leaf, Recycle, Trees, Users } from 'lucide-react';

interface EnvironmentalStatsProps {
  ecoPoints: number;
}

/** Five visually distinct environmental statistic cards matching reference. */
export default function EnvironmentalStats({ ecoPoints }: EnvironmentalStatsProps) {
  const stats = [
    {
      id: 'ep',
      value: ecoPoints.toLocaleString(),
      label: 'EcoPoints',
      icon: Leaf,
      iconBg: 'bg-gradient-to-br from-[#fde047] to-[#f59e0b] text-white',
      border: 'border-b-[#f59e0b]',
    },
    {
      id: 'trees',
      value: '18',
      label: 'Trees Planted',
      icon: Trees,
      iconBg: 'bg-gradient-to-br from-[#4ade80] to-[#15803d] text-white',
      border: 'border-b-[#16a34a]',
    },
    {
      id: 'water',
      value: '3',
      label: 'Water Bodies Restored',
      icon: Droplets,
      iconBg: 'bg-gradient-to-br from-[#38bdf8] to-[#0284c7] text-white',
      border: 'border-b-[#0284c7]',
    },
    {
      id: 'recycled',
      value: '42 kg',
      label: 'Recycled',
      icon: Recycle,
      iconBg: 'bg-gradient-to-br from-[#34d399] to-[#059669] text-white',
      border: 'border-b-[#059669]',
    },
    {
      id: 'reached',
      value: '120',
      label: 'People Reached',
      icon: Users,
      iconBg: 'bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white',
      border: 'border-b-[#ea580c]',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div
            key={s.id}
            className={`flex items-center gap-3 rounded-[20px] border-[1.5px] border-[#c4e2ce] border-b-[4px] ${s.border} bg-white px-3.5 py-3.5 shadow-[0_12px_24px_-14px_rgba(10,62,36,0.24)] transition-all duration-200 hover:-translate-y-1`}
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${s.iconBg}`}
            >
              <Icon className="h-6 w-6" strokeWidth={2.5} />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[21px] font-black text-[#091f24] sm:text-[23px]">
                {s.value}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-bold text-[#3e5c54]">
                {s.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
