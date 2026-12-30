import { Check, Flame } from 'lucide-react';
import { WEEKLY_STREAK_DAYS } from '../data/questsData';

/** Reusable Active Streak card with weekly Mon–Sun completion indicators. */
export default function StreakWidget() {
  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 fill-[#f97316] text-[#ea580c]" />
          <h2 className="text-[16.5px] font-extrabold text-[#0d2329]">Active Streak</h2>
        </div>
        <span className="rounded-full bg-[#e3f7e8] px-3 py-0.5 text-[12px] font-bold text-[#14532d]">
          7 Days
        </span>
      </div>

      <p className="mt-1.5 text-[12.5px] leading-snug text-[#4d676c]">
        Complete at least one quest daily to keep your streak alive!
      </p>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {WEEKLY_STREAK_DAYS.map(({ day, active }) => (
          <div key={day} className="flex flex-col items-center gap-1.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition-transform hover:scale-105 ${
                active
                  ? 'border-[#16a34a] bg-[#16a34a] text-white shadow-sm'
                  : 'border-[#d3e2da] bg-[#f7fbf9] text-transparent'
              }`}
            >
              {active && <Check className="h-4 w-4" strokeWidth={3} />}
            </span>
            <span
              className={`text-[11px] font-semibold ${
                active ? 'text-[#0d2329]' : 'text-[#6c8287]'
              }`}
            >
              {day}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
