import { useState } from 'react';
import { ChevronDown, Cloud, Layers, Leaf, Trees } from 'lucide-react';
import {
  CONTRIBUTION_BY_TIMEFRAME,
  type ContributionTimeframe,
} from '../data/questsData';

interface ContributionWidgetProps {
  bonusPoints?: number;
}

const TIMEFRAMES: ContributionTimeframe[] = ['This Month', 'This Week', 'All Time'];

/** Reusable My Contribution summary widget with interactive timeframe selector. */
export default function ContributionWidget({ bonusPoints = 0 }: ContributionWidgetProps) {
  const [timeframe, setTimeframe] = useState<ContributionTimeframe>('This Month');
  const stats = CONTRIBUTION_BY_TIMEFRAME[timeframe];

  const tiles = [
    {
      label: 'EcoPoints',
      value: (stats.ecoPoints + bonusPoints).toLocaleString(),
      icon: Leaf,
      bg: 'bg-[#e6f9ea] text-[#16a34a]',
    },
    {
      label: 'Trees Planted',
      value: stats.treesPlanted.toString(),
      icon: Trees,
      bg: 'bg-[#e6f9ea] text-[#15803d]',
    },
    {
      label: 'CO₂ Reduced',
      value: `${stats.co2Kg} kg`,
      icon: Cloud,
      bg: 'bg-[#e0f2fe] text-[#0284c7]',
    },
    {
      label: 'Quests Completed',
      value: stats.questsCompleted.toString(),
      icon: Layers,
      bg: 'bg-[#e6f9ea] text-[#16a34a]',
    },
  ];

  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16a34a] text-white">
            <Leaf className="h-4 w-4 fill-white/90" />
          </span>
          <h2 className="text-[16.5px] font-extrabold text-[#0d2329]">My Contribution</h2>
        </div>

        <div className="relative">
          <select
            aria-label="Contribution timeframe"
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as ContributionTimeframe)}
            className="appearance-none rounded-lg bg-[#f3faf5] py-1 pl-2.5 pr-6 text-[12px] font-bold text-[#14532d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/30"
          >
            {TIMEFRAMES.map((tf) => (
              <option key={tf} value={tf}>
                {tf}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#14532d]" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3.5">
        {tiles.map(({ label, value, icon: Icon, bg }) => (
          <div key={label} className="flex items-center gap-2.5">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[17px] font-extrabold leading-tight text-[#0d2329]">
                {value}
              </p>
              <p className="truncate text-[11px] font-medium text-[#526c70]">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
