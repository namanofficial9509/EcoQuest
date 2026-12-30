import { motion } from 'framer-motion';
import { Check, Flame } from 'lucide-react';
import { PROFILE_STREAK_DAYS } from '../data/profileData';

/** Active 7-Day Streak card with animated weekly completion circles. */
export default function ActiveStreakCard() {
  return (
    <section className="rounded-[22px] border-[1.5px] border-[#b7dec4] bg-white p-4 shadow-[0_12px_26px_-14px_rgba(10,62,36,0.22)] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[17.5px] font-black text-[#091f24]">
          <Flame className="h-5 w-5 fill-[#f97316] text-[#ea580c]" />
          <span>Active Streak</span>
        </h2>
        <span className="rounded-full bg-[#e6f7eb] px-3 py-0.5 text-[12px] font-extrabold text-[#14532d]">
          7 Days
        </span>
      </div>

      <p className="mt-1 text-[12px] font-medium text-[#4a656a]">
        Maintain your streak through daily verified activity.
      </p>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {PROFILE_STREAK_DAYS.map((d, idx) => (
          <div key={d.day} className="flex flex-col items-center gap-1.5">
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.06, duration: 0.25 }}
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                d.done
                  ? 'border-[#15803d] bg-[#16a34a] text-white shadow-sm'
                  : 'border-[#dce8e1] bg-[#f4f7f5] text-transparent'
              }`}
            >
              <Check className="h-4 w-4" strokeWidth={3} />
            </motion.span>
            <span className="text-[11px] font-bold text-[#355156]">{d.day}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
