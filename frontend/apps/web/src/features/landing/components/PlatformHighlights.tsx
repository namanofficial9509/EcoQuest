import { motion } from 'framer-motion';
import { BarChart3, Layers, ShieldCheck, Sprout, Trophy, Users, Zap } from 'lucide-react';
import { PLATFORM_HIGHLIGHTS } from '../data/landingData';
import type { PlatformHighlightItem } from '../../../types/landing';

function HighlightIcon({ icon }: { icon: PlatformHighlightItem['icon'] }) {
  const cls = 'h-6 w-6 text-[#25a028] transition-transform duration-300 group-hover:scale-110';
  if (icon === 'zap') return <Zap className={`${cls} fill-[#25a028]/15`} strokeWidth={2.2} />;
  if (icon === 'layers') return <Layers className={cls} strokeWidth={2.2} />;
  if (icon === 'shield') return <ShieldCheck className={cls} strokeWidth={2.2} />;
  if (icon === 'trophy') return <Trophy className={cls} strokeWidth={2.2} />;
  if (icon === 'users') return <Users className={cls} strokeWidth={2.2} />;
  return <Sprout className={cls} strokeWidth={2.2} />;
}

export default function PlatformHighlights() {
  return (
    <section id="why-ecoquest" className="py-14 sm:py-20">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-[660px] text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd6] bg-[#e5f7ea] px-4 py-1 text-[12px] font-semibold text-[#116530]">
            <BarChart3 className="h-3.5 w-3.5 text-[#2da426]" />
            <span>Platform Highlights</span>
          </span>
          <h2 className="mt-4 text-[30px] font-extrabold tracking-[-0.025em] text-[#0c1f24] sm:text-[38px]">
            Why Choose{' '}
            <span className="bg-gradient-to-r from-[#0e6b35] to-[#2ea428] bg-clip-text text-transparent">
              EcoQuest?
            </span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#476166] sm:text-[16px]">
            A complete, gamified platform to turn environmental efforts into measurable and lasting
            change.
          </p>
        </motion.div>

        <div className="mt-11 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {PLATFORM_HIGHLIGHTS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group flex items-start gap-4 rounded-2xl border border-[#e3efe7] bg-white p-5 shadow-eco-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-eco-hover sm:p-6"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e9f8ed] transition-colors duration-300 group-hover:bg-[#d7f4de]">
                <HighlightIcon icon={item.icon} />
              </div>
              <div>
                <h3 className="text-[16.5px] font-bold leading-snug text-[#0d2329]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#4c666b]">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
