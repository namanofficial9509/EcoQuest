import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckSquare, Leaf, MapPin, Sprout } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/landingData';
import type { StepItem } from '../../../types/landing';

/** Subtle decorative floating leaf accent echoing the Hero & reference design. */
function DecorLeaf({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 64 36"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 28C16 6 42 2 60 6C52 24 28 36 4 28Z" fill="url(#howLeafGrad)" />
      <path
        d="M6 27C20 18 38 11 56 8"
        stroke="#c8f782"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.65"
      />
      <defs>
        <linearGradient id="howLeafGrad" x1="4" y1="28" x2="60" y2="6" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2da426" />
          <stop offset="0.55" stopColor="#5ed128" />
          <stop offset="1" stopColor="#9cf03c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Rich vector fallback matching the 3D card icon style when a raster asset isn't loaded. */
function StepIllustrationFallback({ number }: { number: number }) {
  if (number === 4) {
    return (
      <svg viewBox="0 0 160 112" className="h-28 w-auto drop-shadow-[0_10px_14px_rgba(202,138,4,0.22)]" fill="none" aria-hidden="true">
        {/* Left & Right Laurel Branches */}
        <path d="M52 88C34 72 30 48 44 30" stroke="#2f9e2b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M108 88C126 72 130 48 116 30" stroke="#2f9e2b" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="38" cy="70" rx="10" ry="5" transform="rotate(-38 38 70)" fill="#52cb2e" />
        <ellipse cx="33" cy="54" rx="10" ry="5" transform="rotate(-12 33 54)" fill="#62db37" />
        <ellipse cx="39" cy="39" rx="9" ry="4.5" transform="rotate(24 39 39)" fill="#78e849" />
        <ellipse cx="122" cy="70" rx="10" ry="5" transform="rotate(38 122 70)" fill="#52cb2e" />
        <ellipse cx="127" cy="54" rx="10" ry="5" transform="rotate(12 127 54)" fill="#62db37" />
        <ellipse cx="121" cy="39" rx="9" ry="4.5" transform="rotate(-24 121 39)" fill="#78e849" />
        {/* Golden Trophy Cup */}
        <path d="M58 26H102V46C102 62 92 71 80 71C68 71 58 62 58 46V26Z" fill="url(#trophyGold)" />
        <path d="M58 32H48C48 47 54 53 62 53" stroke="#eab308" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M102 32H112C112 47 106 53 98 53" stroke="#eab308" strokeWidth="5.5" strokeLinecap="round" />
        <rect x="75" y="70" width="10" height="14" rx="2" fill="#d99a08" />
        <rect x="61" y="84" width="38" height="11" rx="4" fill="url(#trophyBase)" />
        {/* Highlight glint & center star */}
        <path d="M64 31C64 42 66 53 71 61" stroke="#fff6b8" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        <path
          d="M80 37L83.2 43.8L90.6 44.7L85.2 49.8L86.6 57L80 53.4L73.4 57L74.8 49.8L69.4 44.7L76.8 43.8L80 37Z"
          fill="#fff3a1"
          stroke="#d99506"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="trophyGold" x1="58" y1="24" x2="102" y2="70" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffe566" />
            <stop offset="0.52" stopColor="#f6b910" />
            <stop offset="1" stopColor="#cc8504" />
          </linearGradient>
          <linearGradient id="trophyBase" x1="61" y1="84" x2="99" y2="95" gradientUnits="userSpaceOnUse">
            <stop stopColor="#facc15" />
            <stop offset="1" stopColor="#b97704" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  const iconCls = 'h-12 w-12 text-[#239c32]';
  return (
    <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#e7f9ec] to-[#d0f2d9] shadow-inner">
      {number === 1 && <MapPin className={iconCls} strokeWidth={1.8} />}
      {number === 2 && <Sprout className={iconCls} strokeWidth={1.8} />}
      {number === 3 && <CheckSquare className={iconCls} strokeWidth={1.8} />}
    </div>
  );
}

/** Consistent clean emerald/mint aurora radial glow matching card #4 across all four cards. */
const UNIFORM_CARD_AURORA =
  'radial-gradient(circle at 20% 22%, rgba(52, 211, 153, 0.28) 0%, transparent 56%), radial-gradient(circle at 82% 82%, rgba(74, 222, 128, 0.34) 0%, transparent 58%)';

function StepCard({ step, index }: { step: StepItem; index: number }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="aurora-step-card group flex h-full flex-col items-center rounded-[28px] px-6 pb-7 pt-6 text-center"
    >
      {/* Soft inner emerald aurora radial glow (no curved bands) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: UNIFORM_CARD_AURORA }}
      />

      {/* Crisp top-edge glass sheen highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95"
      />

      {/* Illustration perched over a soft translucent pedestal glow */}
      <div className="relative z-10 flex h-32 w-full flex-col items-center justify-end overflow-visible pb-2">
        <div
          aria-hidden="true"
          className="aurora-pedestal pointer-events-none absolute bottom-1 h-7 w-32 rounded-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="relative z-10 transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-105">
          {step.image && !imgError ? (
            <img
              src={step.image}
              alt={step.alt}
              onError={() => setImgError(true)}
              className="h-28 w-auto max-w-[165px] object-contain drop-shadow-[0_10px_14px_rgba(16,128,60,0.16)]"
            />
          ) : (
            <StepIllustrationFallback number={step.number} />
          )}
        </div>
      </div>

      <h3 className="relative z-10 mt-3 text-[18px] font-bold tracking-tight text-[#0d2329]">
        {step.number}. {step.title}
      </h3>
      <p className="relative z-10 mt-2 max-w-[230px] text-[13.5px] leading-relaxed text-[#456065]">
        {step.description}
      </p>
    </motion.div>
  );
}

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative overflow-x-clip py-16 sm:py-20">
      {/* Subtle airy green bokeh & flying leaves matching the cohesive landing palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#9df0be]/25 blur-[70px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-[#9ee5f2]/28 blur-[75px]"
      />
      <DecorLeaf className="animate-eco-leaf absolute left-[18%] top-12 hidden h-6 w-10 rotate-[-24deg] opacity-75 lg:block" />
      <DecorLeaf className="animate-eco-leaf absolute right-[15%] top-16 hidden h-4 w-7 rotate-[18deg] opacity-70 lg:block" />
      <DecorLeaf className="animate-eco-leaf absolute right-[2%] top-20 hidden h-10 w-16 rotate-[-18deg] opacity-85 lg:block" />
      <DecorLeaf className="animate-eco-leaf absolute left-[-1%] top-8 h-14 w-24 rotate-[16deg] opacity-35 blur-[3px]" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Header with highlighted emerald "4 Simple Steps" & fresh curved brush underline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-[760px] text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd6] bg-[#e5f7ea]/90 px-4 py-1 text-[12px] font-semibold text-[#116530] shadow-sm backdrop-blur-sm">
            <Leaf className="h-3.5 w-3.5 fill-[#2da426] text-[#2da426]" />
            <span>How It Works</span>
          </span>
          <h2 className="mt-4 text-[30px] font-extrabold tracking-[-0.025em] text-[#0c1f24] sm:text-[38px] lg:text-[42px]">
            Your Green Journey in{' '}
            <span className="relative inline-block bg-gradient-to-r from-[#0e7c38] to-[#2ea428] bg-clip-text text-transparent">
              4 Simple Steps
              <svg
                viewBox="0 0 260 14"
                className="absolute -bottom-1.5 left-0 w-full text-[#37bf2c]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 10C66 3 166 2 257 8"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#476166] sm:text-[16px]">
            From finding opportunities to creating lasting impact, EcoQuest makes environmental
            action simple, rewarding, and community-driven.
          </p>
        </motion.div>

        {/* 4 Frosted Glass + Aurora Green Step Cards with glowing circular connecting arrows */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:flex lg:items-center lg:gap-0">
          {HOW_IT_WORKS_STEPS.map((step, idx) => (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="w-full">
                <StepCard step={step} index={idx} />
              </div>

              {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.12 + 0.18 }}
                  className="mx-2.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/95 bg-white/80 text-[#18803c] shadow-[0_8px_20px_-6px_rgba(16,128,60,0.28)] backdrop-blur-md transition-transform duration-300 hover:scale-110 lg:flex"
                  aria-hidden="true"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
