import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Info, Layers, Leaf, Play, Trees, Users } from 'lucide-react';
import { HERO_STATS } from '../data/landingData';
import Navbar from './Navbar';
import { DesktopFloatingCards, MobileOpportunityCardList } from './FloatingOpportunityCards';
import FeatureStrip from './FeatureStrip';

// Lazy-load the 3D WebGL scene so initial text & layout paint instantaneously
const EcoIslandCanvas = lazy(() => import('./EcoIslandCanvas'));

function StatIcon({ icon }: { icon: 'tree' | 'users' | 'layers' | 'leaf' }) {
  const cls = 'h-7 w-7 text-[#34ba28] shrink-0';
  if (icon === 'tree') return <Trees className={cls} strokeWidth={2} />;
  if (icon === 'users') return <Users className={cls} strokeWidth={2} />;
  return <Layers className={cls} strokeWidth={2} />;
}

/** Subtle decorative floating green leaf SVG echoing the hero reference ambience. */
function FloatingLeafDecor({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 64 36"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 28C16 6 42 2 60 6C52 24 28 36 4 28Z"
        fill="url(#leafGrad)"
      />
      <path d="M6 27C20 18 38 11 56 8" stroke="#c8f782" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      <defs>
        <linearGradient id="leafGrad" x1="4" y1="28" x2="60" y2="6" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2da426" />
          <stop offset="0.55" stopColor="#5ed128" />
          <stop offset="1" stopColor="#9cf03c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function HeroSection() {
  return (
    <section className="hero-sky-bg relative overflow-x-clip pb-12 sm:pb-16">
      {/* Subtle flying leaf accents matching the reference image */}
      <FloatingLeafDecor className="animate-eco-leaf absolute left-[38%] top-[10%] hidden h-5 w-8 rotate-[-22deg] opacity-75 lg:block" />
      <FloatingLeafDecor className="animate-eco-leaf absolute left-[46%] bottom-[26%] hidden h-6 w-10 rotate-[32deg] opacity-80 xl:block" />
      <FloatingLeafDecor className="animate-eco-leaf absolute right-[2%] top-[11%] hidden h-10 w-16 rotate-[-18deg] opacity-85 lg:block" />
      <FloatingLeafDecor className="animate-eco-leaf absolute right-[4%] bottom-[21%] hidden h-8 w-14 rotate-[20deg] opacity-85 lg:block" />
      <FloatingLeafDecor className="animate-eco-leaf absolute left-[-1%] top-[6%] h-14 w-24 rotate-[18deg] opacity-40 blur-[4px]" />

      <Navbar />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 pt-4 sm:px-8 lg:px-12 lg:pt-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-4">
          {/* LEFT COLUMN: Hero Copy, CTAs, Inline Stats */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 xl:col-span-5"
          >
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ccebd6] bg-[#e5f7ea]/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#116530] shadow-sm sm:text-[11.5px]">
              <Leaf className="h-3.5 w-3.5 fill-[#2da426] text-[#2da426]" />
              <span>Community Powered Environmental Action</span>
            </div>

            {/* Hero Headline */}
            <h1 className="mt-4 text-[40px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0c1f24] sm:text-[48px] xl:text-[54px]">
              <span className="xl:whitespace-nowrap">Turn Green Actions</span>
              <br />
              Into{' '}
              <span className="bg-gradient-to-r from-[#117a37] to-[#2ea428] bg-clip-text text-transparent">
                Real-World
              </span>
              <br />
              <span className="relative inline-block text-[#147d34]">
                Impact.
                {/* Fresh curved green brush stroke underline */}
                <svg
                  viewBox="0 0 230 16"
                  className="absolute -bottom-1.5 left-0 w-full text-[#37bf2c]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 12C54 4 142 3 227 9"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 max-w-[500px] text-[15.5px] leading-[1.68] text-[#2f494f] sm:text-[16.5px]">
              Discover environmental opportunities, create meaningful projects, contribute to
              ongoing initiatives and earn rewards for every verified action. Together, we can build
              a greener future.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#join-movement"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0b6136] to-[#063f25] px-7 text-[15px] font-semibold text-white shadow-eco-btn transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0f703f] hover:to-[#084c2e] hover:shadow-[0_16px_28px_-10px_rgba(8,76,46,0.52)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
              >
                <span>Start Your EcoQuest</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              <a
                href="#explore-opportunities"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#1a6840]/50 bg-white/80 px-6 text-[15px] font-semibold text-[#0d3b26] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0d5430] hover:bg-white hover:shadow-eco-card active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
              >
                <Play className="h-3.5 w-3.5 fill-[#0d3b26] text-[#0d3b26] transition-transform duration-200 group-hover:scale-110" />
                <span>Explore Opportunities</span>
              </a>
            </div>

            {/* Inline Hero Stats */}
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-[#d8ece0]/80 pt-6 sm:max-w-[490px] sm:gap-6">
              {HERO_STATS.map((stat) => (
                <div key={stat.id} className="flex items-center gap-2.5 sm:gap-3">
                  <StatIcon icon={stat.icon} />
                  <div>
                    <div className="text-[19px] font-extrabold leading-tight tracking-tight text-[#0d2329] sm:text-[22px]">
                      {stat.value.toLocaleString()}
                      {stat.suffix}
                    </div>
                    <div className="text-[11px] font-medium text-[#445f64] sm:text-[12px]">
                      {stat.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Demo Disclaimer */}
            <p className="mt-4 flex items-center gap-1.5 text-[11.5px] font-medium text-[#526d72]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#526d72]" />
              <span>Demo data for illustrative purposes only.</span>
            </p>
          </motion.div>

          {/* RIGHT COLUMN: Interactive 3D Eco-Island + 3 Floating Cards */}
          <div className="relative lg:col-span-7 xl:col-span-7">
            <Suspense
              fallback={
                <div className="flex h-[380px] w-full items-center justify-center sm:h-[460px] lg:h-[560px]">
                  <div className="flex flex-col items-center gap-3 text-[#1a6840]">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#d1f0da] border-t-[#16803c]" />
                    <span className="text-xs font-semibold tracking-wide">Loading 3D Eco-Island...</span>
                  </div>
                </div>
              }
            >
              <EcoIslandCanvas />
            </Suspense>

            {/* Desktop Floating Glass Opportunity Cards (EXACTLY ONCE) */}
            <DesktopFloatingCards />

            {/* Mobile/Tablet Opportunity Cards neatly stacked below island */}
            <MobileOpportunityCardList />
          </div>
        </div>

        {/* Wide 4-item Feature Strip sitting along the bottom of the hero */}
        <div className="mt-10 lg:mt-4">
          <FeatureStrip />
        </div>
      </div>
    </section>
  );
}
