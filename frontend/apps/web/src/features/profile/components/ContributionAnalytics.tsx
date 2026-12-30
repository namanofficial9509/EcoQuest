import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  Droplets,
  Leaf,
  Megaphone,
  Recycle,
  Trees,
} from 'lucide-react';
import { ANALYTICS_DATA, type AnalyticsPeriod } from '../data/profileData';

const PERIODS: AnalyticsPeriod[] = ['This Month', 'Last 6 Months', 'This Year'];

function BreakdownIcon({ id }: { id: 'trees' | 'cleanups' | 'recycling' | 'awareness' }) {
  if (id === 'trees') return <Trees className="h-4 w-4 text-[#15803d]" />;
  if (id === 'cleanups') return <Droplets className="h-4 w-4 text-[#0284c7]" />;
  if (id === 'recycling') return <Recycle className="h-4 w-4 text-[#16a34a]" />;
  return <Megaphone className="h-4 w-4 text-[#ea580c]" />;
}

/** Interactive animated bar chart with hover tooltips & time-period selector. */
export default function ContributionAnalytics() {
  const [period, setPeriod] = useState<AnalyticsPeriod>('This Month');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const current = ANALYTICS_DATA[period];
  const maxVal = Math.max(...current.bars.map((b) => b.value), 50);

  return (
    <section className="rounded-[22px] border-[1.5px] border-[#b7dec4] bg-white p-4 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.22)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[17.5px] font-black text-[#091f24]">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
            <Leaf className="h-5 w-5 fill-[#4ade80]" strokeWidth={2.4} />
          </span>
          <span>Contribution Analytics</span>
        </h2>

        <div className="relative">
          <select
            aria-label="Select analytics period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as AnalyticsPeriod)}
            className="h-8 appearance-none rounded-full border border-[#d6e7dd] bg-[#f4f9f6] pl-3.5 pr-8 text-[12px] font-bold text-[#0d2329] focus:border-[#15803d] focus:outline-none"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#476065]" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        {/* Animated Bar Chart */}
        <div className="md:col-span-8">
          <div className="flex h-[156px] items-end justify-between gap-2.5 border-b border-[#e2efe6] px-2 pb-1">
            {current.bars.map((bar, idx) => {
              const heightPct = Math.round((bar.value / maxVal) * 100);
              return (
                <div
                  key={`${period}-${bar.label}`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="relative flex h-full flex-1 flex-col items-center justify-end"
                >
                  {hoveredIdx === idx && (
                    <span className="absolute -top-6 rounded-md bg-[#073c22] px-2 py-0.5 text-[10.5px] font-bold text-white shadow">
                      {bar.value} pts
                    </span>
                  )}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className={`w-full max-w-[44px] rounded-t-xl transition-colors ${
                      hoveredIdx === idx
                        ? 'bg-gradient-to-t from-[#0e6b35] to-[#4ade80]'
                        : 'bg-gradient-to-t from-[#15803d] to-[#84cc16]'
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between px-2">
            {current.bars.map((bar) => (
              <span
                key={bar.label}
                className="flex-1 text-center text-[11px] font-bold text-[#526c70]"
              >
                {bar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Category Breakdown List */}
        <ul className="space-y-2 rounded-2xl bg-[#f4fbf6] p-3 md:col-span-4">
          {current.breakdown.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between text-[12.5px] font-bold"
            >
              <span className="flex items-center gap-2 text-[#284449]">
                <BreakdownIcon id={item.id} />
                {item.label}
              </span>
              <span className="text-[#127a34]">{item.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
