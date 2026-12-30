import { useState } from 'react';
import { motion } from 'framer-motion';
import { Info, Shield } from 'lucide-react';
import { CURRENT_USER } from '../../dashboard/data/dashboardData';

/** Visually prominent emerald Level 4 progress card with info tooltip popover. */
export default function LevelProgressCard() {
  const [infoOpen, setInfoOpen] = useState(false);
  const pct = Math.round((CURRENT_USER.xp / CURRENT_USER.xpMax) * 100);

  return (
    <section className="relative flex h-full flex-col justify-center overflow-hidden rounded-[22px] bg-gradient-to-br from-[#107838] via-[#095426] to-[#053116] p-4 text-white shadow-[0_16px_32px_-12px_rgba(7,60,38,0.58)] ring-1 ring-[#4ade80]/35 sm:p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#4ade80]/25 blur-[28px]"
      />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#22c55e]/30 ring-2 ring-[#d9f99d]/85 shadow-md">
            <Shield className="h-6 w-6 fill-[#86efac]/35 text-[#fef08a]" strokeWidth={2.6} />
          </span>
          <div>
            <h2 className="text-[17.5px] font-black leading-tight tracking-tight">
              Level {CURRENT_USER.level} &mdash; {CURRENT_USER.title}
            </h2>
            <p className="mt-0.5 text-[12.5px] font-bold text-emerald-100">
              {CURRENT_USER.xp.toLocaleString()} / {CURRENT_USER.xpMax.toLocaleString()} XP &bull;{' '}
              <span className="text-[#fde047]">{pct}%</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setInfoOpen((v) => !v)}
          aria-label="Explain level system"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-emerald-50 hover:bg-white/25"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>

      {/* Animated Progress Bar */}
      <div className="relative z-10 mt-3.5 h-3.5 overflow-hidden rounded-full bg-black/30 ring-1 ring-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-[#facc15] via-[#a3e635] to-[#22c55e] shadow-[0_0_12px_rgba(163,230,53,0.5)]"
        />
      </div>

      {infoOpen && (
        <div className="relative z-10 mt-2.5 rounded-xl bg-white/15 px-3 py-2 text-[11px] leading-snug text-emerald-50 backdrop-blur-sm">
          Earn XP from verified plantations, cleanups, maintenance, and inspections. Reach{' '}
          <strong>2,000 XP</strong> to unlock <strong>Level 5 — Green Leader</strong>.
        </div>
      )}
    </section>
  );
}
