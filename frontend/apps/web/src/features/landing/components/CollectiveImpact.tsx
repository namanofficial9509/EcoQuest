import { useEffect, useRef, useState } from 'react';
import { Layers, Leaf, Trees, Users } from 'lucide-react';
import { COLLECTIVE_IMPACT_STATS } from '../data/landingData';
import type { HeroStatItem } from '../../../types/landing';

function CounterIcon({ icon }: { icon: HeroStatItem['icon'] }) {
  const cls = 'h-9 w-9 text-[#7ef053]';
  if (icon === 'tree') return <Trees className={cls} strokeWidth={1.85} />;
  if (icon === 'users') return <Users className={cls} strokeWidth={1.85} />;
  if (icon === 'layers') return <Layers className={cls} strokeWidth={1.85} />;
  return <Leaf className={cls} strokeWidth={1.85} />;
}

/** Single stat counter that smoothly counts up once when triggered. */
function AnimatedCounter({ target, suffix, active }: { target: number; suffix: string; active: boolean }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    const duration = 2000;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth cubic ease-out deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active, target]);

  return (
    <span className="tabular-nums">
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * Wide forest-green collective impact banner with Intersection Observer count-up stats.
 */
export default function CollectiveImpact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="collective-impact" className="py-6 sm:py-10">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[28px] border border-white/25 bg-[#073c26] px-7 py-10 text-white shadow-[0_26px_54px_-18px_rgba(7,60,38,0.48),inset_0_1px_0_rgba(255,255,255,0.25)] sm:px-10 sm:py-12 lg:px-12 lg:py-12">
          {/* Atmospheric misty forest background smoothly blended into deep forest green */}
          <img
            src="/images/collective-impact-bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-left opacity-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#063822]/52 via-[#073c26]/80 to-[#063520]/94"
          />
          {/* Subtle luminous aurora emerald glow along the bottom-right rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-8 h-40 w-80 rounded-full bg-[#64f568]/22 blur-[55px]"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
            {/* Left heading */}
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#b8f7c4]">
                <Leaf className="h-4 w-4 fill-[#76ef4c] text-[#76ef4c]" />
                <span>Our Collective Impact</span>
              </div>
              <h2 className="mt-2.5 text-[30px] font-extrabold leading-[1.12] tracking-[-0.02em] sm:text-[36px]">
                A Healthier Planet,
                <br />
                <span className="text-[#8ef25e]">Built Together.</span>
              </h2>
            </div>

            {/* Right 4 animated counters separated by vertical dividers */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4 lg:col-span-8 lg:gap-0">
              {COLLECTIVE_IMPACT_STATS.map((stat, idx) => (
                <div
                  key={stat.id}
                  className={`flex flex-col items-center text-center lg:px-4 ${
                    idx === 0 ? 'lg:border-l lg:border-white/20' : 'sm:border-l sm:border-white/20'
                  }`}
                >
                  <CounterIcon icon={stat.icon} />
                  <div className="mt-2.5 text-[28px] font-extrabold leading-none tracking-tight sm:text-[32px]">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} active={inView} />
                  </div>
                  <div className="mt-1.5 text-[13px] font-medium text-[#d2f0da]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
