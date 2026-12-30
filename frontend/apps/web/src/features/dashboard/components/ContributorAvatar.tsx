import { Building2 } from 'lucide-react';

interface ContributorAvatarProps {
  id: string;
  size?: 'sm' | 'md' | 'lg';
  ringClass?: string;
}

interface PortraitConfig {
  bg: string;
  skin: string;
  hair: string;
  shirt: string;
  style: 'female-long' | 'female-bun' | 'male-short' | 'male-glasses' | 'male-wavy';
}

const PORTRAITS: Record<string, PortraitConfig> = {
  aditi: {
    bg: 'from-[#ede9fe] via-[#ddd6fe] to-[#c4b5fd]',
    skin: '#f0c4a0',
    hair: '#241812',
    shirt: '#6d28d9',
    style: 'female-long',
  },
  rohan: {
    bg: 'from-[#e0f2fe] via-[#bae6fd] to-[#7dd3fc]',
    skin: '#e0ad86',
    hair: '#1f1814',
    shirt: '#0369a1',
    style: 'male-short',
  },
  priya: {
    bg: 'from-[#dbeafe] via-[#bfdbfe] to-[#93c5fd]',
    skin: '#eab994',
    hair: '#271a14',
    shirt: '#1d4ed8',
    style: 'female-bun',
  },
  naman: {
    bg: 'from-[#dcfce7] via-[#bbf7d0] to-[#86efac]',
    skin: '#dfa980',
    hair: '#1c1714',
    shirt: '#15803d',
    style: 'male-glasses',
  },
  kunal: {
    bg: 'from-[#d1fae5] via-[#a7f3d0] to-[#6ee7b7]',
    skin: '#d9a47c',
    hair: '#2b1e16',
    shirt: '#047857',
    style: 'male-wavy',
  },
  simran: {
    bg: 'from-[#e0f7fa] via-[#b2ebf2] to-[#80deea]',
    skin: '#efbf98',
    hair: '#231711',
    shirt: '#0f766e',
    style: 'female-long',
  },
  arjun: {
    bg: 'from-[#fef3c7] via-[#fde68a] to-[#fcd34d]',
    skin: '#dfa77e',
    hair: '#1e1612',
    shirt: '#b45309',
    style: 'male-short',
  },
  ishita: {
    bg: 'from-[#ffedd5] via-[#fed7aa] to-[#fdba74]',
    skin: '#f0c19d',
    hair: '#2b1c15',
    shirt: '#c2410c',
    style: 'female-bun',
  },
};

/**
 * Illustrated SVG contributor portrait avatars (zero external dependencies, zero broken URLs)
 * replacing generic initials circles across the Leaderboard and Category Leaders cards.
 */
export default function ContributorAvatar({
  id,
  size = 'md',
  ringClass = 'ring-white',
}: ContributorAvatarProps) {
  const dim =
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  if (id.startsWith('org-')) {
    return (
      <div
        className={`flex ${dim} shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16a34a] to-[#065f46] text-white shadow-sm ring-2 ${ringClass}`}
      >
        <Building2 className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
      </div>
    );
  }

  const cfg = PORTRAITS[id] ?? PORTRAITS.naman;

  return (
    <div
      className={`relative ${dim} shrink-0 overflow-hidden rounded-full bg-gradient-to-br ${cfg.bg} shadow-sm ring-2 ${ringClass}`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        {/* Back hair for long styles */}
        {cfg.style === 'female-long' && (
          <path d="M16 32C16 14 48 14 48 32V52H16V32Z" fill={cfg.hair} />
        )}
        {cfg.style === 'female-bun' && (
          <circle cx="32" cy="14" r="9" fill={cfg.hair} />
        )}

        {/* Shoulders / Shirt */}
        <path
          d="M10 64C12 49 21 44 32 44C43 44 52 49 54 64H10Z"
          fill={cfg.shirt}
        />
        {/* Neck */}
        <rect x="27" y="38" width="10" height="9" rx="4" fill={cfg.skin} />
        {/* Head */}
        <ellipse cx="32" cy="29" rx="12" ry="13.5" fill={cfg.skin} />
        {/* Hair cap */}
        {cfg.style === 'female-long' || cfg.style === 'female-bun' ? (
          <path
            d="M19 29C19 17 25 13 32 13C39 13 45 17 45 29C42 22 36 20 32 21C27 20 22 22 19 29Z"
            fill={cfg.hair}
          />
        ) : (
          <path
            d="M19 26C19 16 25 13 32 13C40 13 45 17 45 26C43 21 38 19 32 19C26 19 21 21 19 26Z"
            fill={cfg.hair}
          />
        )}
        {/* Eyes & Smile */}
        <circle cx="27.5" cy="29.5" r="1.4" fill="#1e293b" />
        <circle cx="36.5" cy="29.5" r="1.4" fill="#1e293b" />
        {cfg.style === 'male-glasses' && (
          <g stroke="#1f2937" strokeWidth="1.5" fill="none">
            <rect x="23" y="26.5" width="8.5" height="6" rx="2" />
            <rect x="32.5" y="26.5" width="8.5" height="6" rx="2" />
            <line x1="31.5" y1="29.5" x2="32.5" y2="29.5" />
          </g>
        )}
        <path
          d="M27.5 34.5C29.5 37 34.5 37 36.5 34.5"
          stroke="#9c5a3c"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Subtle rosy cheeks */}
        <circle cx="23.5" cy="33" r="2.2" fill="#f87171" opacity="0.22" />
        <circle cx="40.5" cy="33" r="2.2" fill="#f87171" opacity="0.22" />
      </svg>
    </div>
  );
}
