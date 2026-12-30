import { ArrowRight, CheckCircle2, Leaf, Megaphone, Recycle, Waves } from 'lucide-react';
import type { ProjectTypeOption } from '../data/projectTypesData';

interface ProjectTypeCardProps {
  project: ProjectTypeOption;
  onSelect: (project: ProjectTypeOption) => void;
}

function TypeIcon({ type }: { type: ProjectTypeOption['id'] }) {
  const cls = 'h-8 w-8';
  if (type === 'plantation')
    return <Leaf className={`${cls} fill-[#22c55e] text-[#14532d]`} strokeWidth={2.2} />;
  if (type === 'cleanup')
    return <Waves className={`${cls} text-[#0284c7]`} strokeWidth={2.6} />;
  if (type === 'recycling')
    return <Recycle className={`${cls} text-[#16a34a]`} strokeWidth={2.4} />;
  return <Megaphone className={`${cls} fill-[#c4b5fd] text-[#6d28d9]`} strokeWidth={2.3} />;
}

/** Visually rich right-side artwork matching each project category card. */
function CardRightVisual({ visualType }: { visualType: ProjectTypeOption['visualType'] }) {
  if (visualType === 'plantation') {
    return (
      <div className="relative flex h-full w-full items-end justify-center overflow-hidden">
        <img
          src="/images/step-action.png"
          alt="Tree plantation sapling in soil"
          className="h-[190px] w-auto object-contain drop-shadow-[0_14px_20px_rgba(22,128,60,0.22)] transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  if (visualType === 'cleanup') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-r-[24px]">
        <img
          src="/images/opp-lake-cleanup.jpg"
          alt="Lake cleanup volunteer removing plastic bottle"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
          }}
        />
      </div>
    );
  }

  if (visualType === 'recycling') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-r-[24px]">
        <img
          src="/images/opp-waste-recycling.jpg"
          alt="Plastic bottle sorted into green recycling bin"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
          }}
        />
      </div>
    );
  }

  // Awareness Campaign: Crisp glowing Earth globe encircled by emerald leaves & cupped hands
  return (
    <div className="relative flex h-full w-full items-end justify-center overflow-hidden">
      <svg
        viewBox="0 0 220 190"
        className="h-[188px] w-auto transition-transform duration-500 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="earthGlow" cx="50%" cy="42%" r="48%">
            <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="earthSphere" cx="36%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="55%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="82" r="78" fill="url(#earthGlow)" />
        {/* Floating green leaves framing the globe */}
        <ellipse cx="44" cy="70" rx="22" ry="11" transform="rotate(-38 44 70)" fill="#22c55e" />
        <ellipse cx="52" cy="108" rx="18" ry="9" transform="rotate(24 52 108)" fill="#4ade80" />
        <ellipse cx="176" cy="64" rx="22" ry="11" transform="rotate(34 176 64)" fill="#22c55e" />
        <ellipse cx="168" cy="104" rx="18" ry="9" transform="rotate(-22 168 104)" fill="#4ade80" />
        {/* Earth */}
        <circle cx="110" cy="82" r="46" fill="url(#earthSphere)" />
        {/* Green continents */}
        <path
          d="M84 60 C96 52 114 58 118 72 C122 86 108 98 92 92 C78 86 76 68 84 60 Z"
          fill="#22c55e"
        />
        <path
          d="M126 70 C138 66 148 76 146 92 C144 102 132 106 126 98 C122 90 120 76 126 70 Z"
          fill="#4ade80"
        />
        <ellipse cx="96" cy="112" rx="14" ry="8" fill="#16a34a" opacity="0.85" />
        {/* Glossy highlight */}
        <ellipse cx="94" cy="62" rx="14" ry="7" transform="rotate(-28 94 62)" fill="#ffffff" opacity="0.28" />
        {/* Cupped supportive hands */}
        <path
          d="M52 138 C56 154 78 168 106 168 L106 188 H74 C56 176 46 156 52 138 Z"
          fill="#f2c49b"
          stroke="#d49c6e"
          strokeWidth="1.5"
        />
        <path
          d="M168 138 C164 154 142 168 114 168 L114 188 H146 C164 176 174 156 168 138 Z"
          fill="#f2c49b"
          stroke="#d49c6e"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/**
 * Large visually rich horizontal Project Type Card matching the reference screenshot.
 * Entire card and CTA button are interactive and preserve the selected project type.
 */
export default function ProjectTypeCard({ project, onSelect }: ProjectTypeCardProps) {
  return (
    <article
      onClick={() => onSelect(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(project);
        }
      }}
      style={{
        background: project.cardBg,
        borderColor: project.cardBorder,
      }}
      className="group relative flex min-h-[228px] cursor-pointer flex-col overflow-hidden rounded-[26px] border shadow-[0_14px_34px_-16px_rgba(8,76,46,0.16)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_24px_46px_-16px_rgba(16,128,60,0.24)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c] sm:flex-row"
    >
      {/* Left content column */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/90 shadow-[0_8px_18px_-8px_rgba(8,76,46,0.22)] transition-transform duration-300 group-hover:scale-105 ${project.iconBg}`}
            >
              <TypeIcon type={project.id} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[20px] font-extrabold leading-tight tracking-tight text-[#0c1f24] sm:text-[21px]">
                {project.title}
              </h3>
              <p className="mt-1 text-[13px] font-medium leading-snug text-[#2f494f]">
                {project.description}
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-1.5">
            {project.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2 text-[12.5px] font-semibold text-[#17362e]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 fill-[#16a34a] text-white" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(project);
          }}
          className="group/btn mt-5 inline-flex h-11 w-full max-w-[280px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#137a32] to-[#084c20] px-6 text-[13.5px] font-bold text-white shadow-[0_10px_22px_-8px_rgba(8,76,46,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
        >
          <span>{project.ctaLabel}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
        </button>
      </div>

      {/* Right rich visual area */}
      <div className="relative h-[160px] w-full shrink-0 sm:h-auto sm:w-[40%] md:w-[42%]">
        <CardRightVisual visualType={project.visualType} />
      </div>
    </article>
  );
}
