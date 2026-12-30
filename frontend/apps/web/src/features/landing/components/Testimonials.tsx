import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, MapPin, Quote, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/landingData';
import type { TestimonialItem } from '../../../types/landing';

const AVATAR_GRADIENTS = [
  'from-[#188c43] to-[#0a4c2e]',
  'from-[#1593a8] to-[#0d5948]',
  'from-[#2da426] to-[#115e30]',
];

function AvatarCircle({ item, idx }: { item: TestimonialItem; idx: number }) {
  const [imgErr, setImgErr] = useState(false);
  const initials = item.name
    .split(' ')
    .map((p) => p[0])
    .join('');

  if (!item.avatar || imgErr) {
    return (
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${
          AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]
        } text-[16px] font-bold tracking-wide text-white shadow-md ring-2 ring-[#dcf5e3]`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={item.avatar}
      alt={item.name}
      onError={() => setImgErr(true)}
      className="h-14 w-14 shrink-0 rounded-full object-cover shadow-sm ring-2 ring-[#dcf5e3]"
    />
  );
}

function TestimonialCard({ item, idx }: { item: TestimonialItem; idx: number }) {
  return (
    <article className="flex h-full w-[330px] shrink-0 flex-col gap-4 rounded-2xl border border-[#e3efe7] bg-white/95 p-5 shadow-eco-card backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-eco-hover sm:w-[420px] sm:flex-row sm:items-center sm:p-6">
      <div className="flex shrink-0 items-center gap-3.5 sm:w-[164px] sm:flex-col sm:items-start sm:gap-2">
        <div className="flex items-center gap-3 sm:gap-2.5">
          <AvatarCircle item={item} idx={idx} />
          <div className="min-w-0">
            <h3 className="whitespace-nowrap text-[14.5px] font-bold leading-tight text-[#0d2329]">
              {item.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[12px] font-medium text-[#526c70]">
              <MapPin className="h-3 w-3 shrink-0 text-[#5e7b80]" />
              <span>{item.location}</span>
            </p>
          </div>
        </div>
        <div
          className="ml-auto flex items-center gap-0.5 sm:ml-0 sm:pl-[66px] sm:pt-0.5"
          aria-label={`${item.rating} out of 5 stars`}
        >
          {Array.from({ length: item.rating }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" />
          ))}
        </div>
      </div>

      <div className="hidden h-20 w-px shrink-0 bg-[#e6efe9] sm:block" aria-hidden="true" />

      <p className="text-[13.5px] italic leading-relaxed text-[#2d464c]">
        &ldquo;{item.quote}&rdquo;
      </p>
    </article>
  );
}

/**
 * Community Stories continuous slideshow:
 * - Seamlessly loops all contributor testimonials horizontally at a comfortable medium pace (34s/loop).
 * - Pauses smoothly on hover/focus so readers can enjoy any story comfortably.
 * - Keeps soft edge fade masks and interactive dot indicators + prev/next pause-free jump controls.
 */
export default function Testimonials() {
  const pageCount = 3;
  const [activeDot, setActiveDot] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Sync dot indicator gently with the continuous medium-pace loop
  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      setActiveDot((d) => (d + 1) % pageCount);
    }, 5600);
    return () => window.clearInterval(id);
  }, [isPaused]);

  const handlePrev = () => setActiveDot((p) => (p - 1 + pageCount) % pageCount);
  const handleNext = () => setActiveDot((p) => (p + 1) % pageCount);

  // Duplicate list twice for mathematically seamless -50% infinite horizontal looping
  const loopItems = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section id="community-stories" className="overflow-x-clip py-14 pb-20 sm:py-20">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-[660px] text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ccebd6] bg-[#e5f7ea] px-4 py-1 text-[12px] font-semibold text-[#116530]">
            <Quote className="h-3.5 w-3.5 fill-[#2da426] text-[#2da426]" />
            <span>Community Stories</span>
          </span>
          <h2 className="mt-4 text-[30px] font-extrabold tracking-[-0.025em] text-[#0c1f24] sm:text-[38px]">
            Hear From Our Contributors
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#476166] sm:text-[16px]">
            Real stories from people who are creating a greener and cleaner environment with
            EcoQuest.
          </p>
        </motion.div>
      </div>

      {/* Seamless full-width continuous slideshow with soft edge fade masks */}
      <div
        className="eco-marquee-viewport relative mx-auto mt-11 max-w-[1600px] overflow-hidden py-3"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
        }}
      >
        <div
          className="eco-marquee-track"
          style={{
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        >
          {loopItems.map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="pr-5">
              <TestimonialCard item={item} idx={idx % TESTIMONIALS.length} />
            </div>
          ))}
        </div>
      </div>

      {/* Controls & progress dots */}
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="mt-7 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous testimonial slide"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3f5e8] text-[#115a2d] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#16803c] hover:text-white active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
          </button>

          <div className="flex items-center gap-2.5" role="tablist" aria-label="Testimonial slides">
            {Array.from({ length: pageCount }).map((_, idx) => {
              const isActive = idx === activeDot;
              return (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide group ${idx + 1}`}
                  onClick={() => setActiveDot(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c] ${
                    isActive ? 'w-6 bg-[#136c33]' : 'w-2.5 bg-[#cfe4d6] hover:bg-[#9cd0ad]'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next testimonial slide"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3f5e8] text-[#115a2d] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#16803c] hover:text-white active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>

        <p className="mt-5 text-center text-[11.5px] font-medium text-[#647d82]">
          Hover any story to pause &middot; Illustrative demo testimonials for preview purposes only.
        </p>
      </div>
    </section>
  );
}
