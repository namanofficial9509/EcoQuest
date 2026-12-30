import { Link } from 'react-router-dom';
import { ArrowLeft, Sprout, Trophy, Users } from 'lucide-react';
import { AUTH_FEATURES } from '../data/authData';

function FeatureIcon({ icon }: { icon: 'sprout' | 'trophy' | 'users' }) {
  const cls = 'h-7 w-7 text-[#25a028]';
  if (icon === 'sprout') return <Sprout className={cls} strokeWidth={2.1} />;
  if (icon === 'trophy') return <Trophy className={cls} strokeWidth={2.1} />;
  return <Users className={cls} strokeWidth={2.1} />;
}

/**
 * Shared left promotional panel preserved in a locked position across both account states:
 * - Spacious vertical balance matching the right registration card height
 * - Custom EcoQuest logo + enlarged wordmark
 * - Generously scaled "Join EcoQuest" headline, subtitle, 3 highlights
 * - Feathered Eco-Island diorama dissolving seamlessly into the sky backdrop
 */
export default function AuthPromoPanel() {
  return (
    <div className="relative flex flex-col">
      {/* Top row: Back link + Custom EcoQuest Logo */}
      <div className="flex flex-col items-start gap-5">
        <Link
          to="/"
          className="group inline-flex items-center gap-1.5 rounded-full border border-[#d6ebdd] bg-white/80 px-4 py-1.5 text-[13px] font-semibold text-[#185d35] shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-x-0.5 hover:border-[#b7dfc4] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span>Back to Home</span>
        </Link>

        <Link
          to="/"
          className="group flex items-center gap-3.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
          aria-label="EcoQuest Home"
        >
          <img
            src="/images/ecoquest-logo.png"
            alt="EcoQuest logo"
            className="h-14 w-14 shrink-0 object-contain drop-shadow-[0_5px_12px_rgba(22,128,60,0.24)] transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
          />
          <span className="text-[32px] font-extrabold leading-none tracking-[-0.025em] text-[#0c2620] sm:text-[36px]">
            EcoQuest
          </span>
        </Link>
      </div>

      {/* Main vertically balanced promotional grid */}
      <div className="relative mt-8 grid grid-cols-1 items-center gap-8 md:grid-cols-12 lg:mt-10 lg:gap-2">
        <div className="relative z-10 md:col-span-6 lg:col-span-6">
          <h1 className="text-[42px] font-extrabold leading-[1.04] tracking-[-0.032em] text-[#0c1f24] sm:text-[52px] xl:text-[58px]">
            Join{' '}
            <span className="bg-gradient-to-r from-[#0e7c38] to-[#2ea428] bg-clip-text text-transparent">
              EcoQuest
            </span>
          </h1>
          <p className="mt-4 max-w-[360px] text-[16px] leading-[1.65] text-[#2c474c] sm:text-[17.5px]">
            Be part of a community turning small green actions into a big impact.
          </p>

          {/* 3 Feature Highlights — generous vertical rhythm */}
          <ul className="mt-9 space-y-6">
            {AUTH_FEATURES.map((item) => (
              <li key={item.id} className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/95 bg-[#eaf9ee]/95 shadow-[0_10px_24px_-10px_rgba(22,128,60,0.3)] backdrop-blur-sm">
                  <FeatureIcon icon={item.icon} />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold leading-snug text-[#0d2329]">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-[14px] leading-snug text-[#466065]">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Enlarged Floating Eco-Island illustration with silky multi-stop seamless fade */}
        <div className="relative flex items-center justify-center md:col-span-6 lg:col-span-6 lg:-ml-12 lg:-mr-10">
          <div className="relative w-full max-w-[440px] lg:max-w-[580px]">
            {/* Soft radial sky glow harmonizing the island with the backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-full opacity-75"
              style={{
                background:
                  'radial-gradient(ellipse 58% 58% at 50% 50%, rgba(206, 240, 250, 0.55) 0%, rgba(226, 248, 242, 0.25) 52%, transparent 80%)',
              }}
            />
            <img
              src="/images/eco-island-fallback.jpg"
              alt="EcoQuest floating island with volunteers planting trees and cleaning water"
              className="relative z-10 w-full select-none object-contain lg:scale-[1.12]"
              style={{
                mixBlendMode: 'multiply',
                maskImage:
                  'radial-gradient(ellipse 56% 56% at 50% 50%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.72) 56%, rgba(0,0,0,0.22) 76%, rgba(0,0,0,0) 94%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 56% 56% at 50% 50%, rgba(0,0,0,1) 36%, rgba(0,0,0,0.72) 56%, rgba(0,0,0,0.22) 76%, rgba(0,0,0,0) 94%)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
