import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flower2, LayoutGrid, MapPin, Recycle, Sprout, Waves } from 'lucide-react';
import { EXPLORE_OPPORTUNITIES } from '../data/landingData';
import type { ExploreOpportunityItem } from '../../../types/landing';

function OpportunityIcon({ icon }: { icon: ExploreOpportunityItem['icon'] }) {
  const cls = 'h-5 w-5 shrink-0';
  if (icon === 'sprout') return <Sprout className={`${cls} text-[#2da426]`} />;
  if (icon === 'waves') return <Waves className={`${cls} text-[#1796c9]`} />;
  if (icon === 'recycle') return <Recycle className={`${cls} text-[#2da426]`} />;
  if (icon === 'flower') return <Flower2 className={`${cls} text-[#46b932]`} />;
  return <MapPin className={`${cls} text-[#188c43]`} />;
}

function OpportunityArtwork({ id }: { id: ExploreOpportunityItem['id'] }) {
  if (id === 'community-garden') {
    return (
      <svg viewBox="0 0 320 220" className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="cgSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d8f5d6" />
            <stop offset="55%" stopColor="#94d88c" />
            <stop offset="100%" stopColor="#439945" />
          </linearGradient>
        </defs>
        <rect width="320" height="220" fill="url(#cgSky)" />
        {/* Warm sunlit bokeh */}
        <circle cx="255" cy="48" r="56" fill="#fff7c2" opacity="0.45" />
        <circle cx="72" cy="42" r="34" fill="#d9ffc2" opacity="0.35" />
        {/* Distant wooden fence */}
        {[20, 62, 104, 146, 188, 230, 272].map((x) => (
          <rect key={x} x={x} y="82" width="12" height="58" rx="3" fill="#7c5638" opacity="0.55" />
        ))}
        {/* Raised garden beds */}
        <polygon points="10,168 180,145 312,178 312,220 10,220" fill="#5e3e26" />
        <polygon points="22,158 178,136 300,166 22,192" fill="#462d1a" />
        {/* Lush leafy plants */}
        {[
          [60, 142, 24, '#3ab037'], [98, 134, 28, '#55cc3e'], [138, 128, 26, '#2f9634'],
          [178, 132, 30, '#62d645'], [216, 140, 27, '#3ca838'], [258, 152, 26, '#71de49'],
          [42, 166, 28, '#4cc43b'], [92, 162, 32, '#2d8c32'], [148, 158, 30, '#63d645'],
          [202, 164, 28, '#46b53a'], [254, 174, 26, '#359c36'], [118, 186, 30, '#5fd442'],
          [184, 190, 28, '#2d8f34'],
        ].map(([cx, cy, r, fill], idx) => (
          <circle key={idx} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} />
        ))}
        {[
          [75, 132, 13], [156, 124, 16], [228, 138, 14], [116, 154, 15], [186, 158, 15],
        ].map(([cx, cy, r], idx) => (
          <circle key={`h-${idx}`} cx={cx} cy={cy} r={r} fill="#a8f078" opacity="0.55" />
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 220" className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="riBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8ed19e" />
          <stop offset="50%" stopColor="#46a36e" />
          <stop offset="100%" stopColor="#1b6b4a" />
        </linearGradient>
      </defs>
      <rect width="320" height="220" fill="url(#riBg)" />
      {/* Blurred park bokeh */}
      <circle cx="60" cy="64" r="46" fill="#d4ffbe" opacity="0.32" />
      <circle cx="270" cy="150" r="58" fill="#0d4a30" opacity="0.35" />
      {/* Phone body tilted naturally */}
      <g transform="translate(158 112) rotate(-9)">
        <rect x="-56" y="-88" width="112" height="176" rx="18" fill="#182a30" stroke="#3c5a63" strokeWidth="3" />
        <rect x="-48" y="-76" width="96" height="152" rx="12" fill="#e6f7ee" />
        {/* Stylized green map grid inside phone */}
        <path d="M-48 -28 Q-4 -40 48 -14 L48 16 Q0 0 -48 24 Z" fill="#9de2b8" />
        <path d="M-24 -76 L-8 76" stroke="#ffffff" strokeWidth="6" opacity="0.85" />
        <path d="M-48 34 L48 10" stroke="#ffffff" strokeWidth="5" opacity="0.85" />
        <circle cx="14" cy="-34" r="18" fill="#b9edd0" />
        {/* Bold red alert location pin */}
        <circle cx="0" cy="-6" r="24" fill="#ef4444" opacity="0.16" />
        <path d="M0 -34C-12 -34 -22 -24 -22 -12C-22 4 0 22 0 22C0 22 22 4 22 -12C22 -24 12 -34 0 -34Z" fill="#ef4444" />
        <circle cx="0" cy="-13" r="7.5" fill="#ffffff" />
        <rect x="-1.8" y="-17.5" width="3.6" height="6" rx="1.8" fill="#ef4444" />
        <circle cx="0" cy="-9.2" r="1.8" fill="#ef4444" />
        {/* Notch */}
        <rect x="-16" y="-72" width="32" height="5" rx="2.5" fill="#182a30" />
      </g>
    </svg>
  );
}

function OpportunityCard({ item, index }: { item: ExploreOpportunityItem; index: number }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.a
      href="#join-movement"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group flex min-w-[235px] shrink-0 snap-start flex-col overflow-hidden rounded-[22px] border border-[#e2eee6] bg-white shadow-eco-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-eco-hover lg:min-w-0 lg:shrink"
    >
      {/* Image area with gentle hover zoom */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#eaf7ef]">
        {item.image && !imgFailed ? (
          <img
            src={item.image}
            alt={item.alt}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <OpportunityArtwork id={item.id} />
        )}
      </div>

      {/* White caption footer */}
      <div className="flex items-center justify-between gap-2 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <OpportunityIcon icon={item.icon} />
          <span className="truncate text-[14.5px] font-bold text-[#0d2329]">{item.title}</span>
        </div>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0f8f3] text-[#175e34] transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-[#16803c] group-hover:text-white">
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
        </span>
      </div>
    </motion.a>
  );
}

export default function ExploreOpportunities() {
  return (
    <section id="explore-opportunities" className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-[660px] text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd6] bg-[#e5f7ea] px-4 py-1 text-[12px] font-semibold text-[#116530]">
            <LayoutGrid className="h-3.5 w-3.5 text-[#2da426]" />
            <span>Explore Opportunities</span>
          </span>
          <h2 className="mt-4 text-[30px] font-extrabold tracking-[-0.025em] text-[#0c1f24] sm:text-[38px]">
            Make an Impact in Multiple Ways
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#476166] sm:text-[16px]">
            Choose from a variety of environmental initiatives and find the one that inspires you.
          </p>
        </motion.div>

        {/* Desktop: 5-column horizontal layout. Mobile: swipeable horizontal cards */}
        <div className="no-scrollbar -mx-5 mt-11 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 pt-1 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0">
          {EXPLORE_OPPORTUNITIES.map((item, idx) => (
            <OpportunityCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
