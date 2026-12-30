import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

/**
 * Wide dark-green CTA banner featuring a mountain, river, forest, and wind turbine
 * landscape on the right with subtle scroll-linked parallax.
 */
export default function JoinMovement() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section id="join-movement" className="py-10 sm:py-14">
      <div ref={containerRef} className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[28px] bg-[#073c26] px-7 py-11 text-white shadow-[0_24px_52px_-18px_rgba(7,60,38,0.45)] sm:px-11 sm:py-14">
          {/* Parallax mountain, river, forest & wind turbine landscape */}
          <motion.img
            style={{ y: bgY }}
            src="/images/green-movement-bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-[10%] right-0 h-[120%] w-full object-cover object-right opacity-95"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#063822] via-[#073c26]/90 to-[#073c26]/10"
          />

          <div className="relative z-10 flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:gap-10">
            <h2 className="text-[30px] font-extrabold leading-[1.12] tracking-[-0.02em] sm:text-[36px] lg:shrink-0">
              Be a Part of the
              <br />
              <span className="text-[#82ef4d]">Green Movement</span>
            </h2>

            <div className="hidden h-16 w-px bg-white/25 lg:block" aria-hidden="true" />

            <p className="max-w-[330px] text-[14.5px] leading-relaxed text-[#d9f3df]">
              Join a growing community of changemakers who are taking real action for a cleaner,
              healthier and more sustainable planet.
            </p>

            <a
              href="#"
              className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7ef053] to-[#5ee03b] px-7 text-[15px] font-bold text-[#07351e] shadow-[0_12px_28px_-8px_rgba(126,240,83,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white lg:ml-4"
            >
              <span>Join EcoQuest</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
