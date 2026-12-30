import { ArrowRight, Sparkles } from 'lucide-react';

interface AISuggestionBannerProps {
  onOpen: () => void;
}

/** Friendly illustrated Eco AI assistant robot matching the reference banner. */
function EcoAIBot() {
  return (
    <svg viewBox="0 0 88 86" className="h-[74px] w-[76px] shrink-0 drop-shadow-[0_8px_14px_rgba(22,128,60,0.22)]" aria-hidden="true">
      {/* Sprouting green antenna leaf */}
      <path d="M44 26 V12" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="35" cy="14" rx="10" ry="5" transform="rotate(-26 35 14)" fill="#4ade80" />
      <ellipse cx="53" cy="12" rx="10" ry="5" transform="rotate(24 53 12)" fill="#22c55e" />
      {/* Robot head */}
      <rect x="14" y="24" width="60" height="40" rx="20" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
      {/* Ears */}
      <rect x="8" y="37" width="8" height="14" rx="4" fill="#94a3b8" />
      <rect x="72" y="37" width="8" height="14" rx="4" fill="#94a3b8" />
      {/* Dark glowing visor screen */}
      <rect x="22" y="32" width="44" height="24" rx="12" fill="#0d2329" />
      {/* Glowing friendly cyan eyes */}
      <circle cx="35" cy="44" r="4.5" fill="#5eead4" />
      <circle cx="53" cy="44" r="4.5" fill="#5eead4" />
      <circle cx="36.5" cy="42.5" r="1.5" fill="#ffffff" />
      <circle cx="54.5" cy="42.5" r="1.5" fill="#ffffff" />
      {/* Subtle rounded smile */}
      <path d="M39 50 Q44 53 49 50" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Rounded shoulder base */}
      <path d="M26 78 C28 66 60 66 62 78 Z" fill="#e2f2e8" stroke="#bbf7d0" strokeWidth="2" />
    </svg>
  );
}

/** Full-width pale-green AI Suggestions promotional banner. */
export default function AISuggestionBanner({ onOpen }: AISuggestionBannerProps) {
  return (
    <section className="flex flex-col items-start justify-between gap-4 rounded-[22px] border border-[#cdebd5] bg-gradient-to-r from-[#eefaf2] via-[#e4f7ea] to-[#dcf4e5] px-5 py-4 shadow-[0_12px_28px_-14px_rgba(22,128,60,0.2)] sm:flex-row sm:items-center sm:px-7">
      <div className="flex items-center gap-4">
        <EcoAIBot />
        <div className="hidden h-12 w-px bg-[#b8dfc5] sm:block" aria-hidden="true" />
        <div>
          <h3 className="text-[18px] font-extrabold text-[#0c2620] sm:text-[19px]">
            Not sure which project to start?
          </h3>
          <p className="mt-0.5 text-[13.5px] font-medium text-[#2f4d44]">
            Get personalized project suggestions based on your location, interests and local
            environmental needs.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#15803d] bg-white px-6 text-[13.5px] font-extrabold text-[#0c4a24] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#127a34] hover:text-white active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
      >
        <Sparkles className="h-4 w-4 text-[#16a34a] transition-colors group-hover:text-[#bef264]" />
        <span>Get AI Suggestions</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    </section>
  );
}
