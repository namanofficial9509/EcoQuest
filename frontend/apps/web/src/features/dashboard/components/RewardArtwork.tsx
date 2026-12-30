import type { RewardItem } from '../data/rewardsData';

/** Uses real photorealistic images for generated reward cards, with crisp artwork fallback for the remaining cards. */
export default function RewardArtwork({ item }: { item: RewardItem }) {
  if (item.artType === 'plant-tree') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/images/opp-tree-plantation.jpg"
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {item.tag && (
          <span className="absolute right-2 top-2 rounded-full bg-[#093b1d]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#bef264] backdrop-blur-sm">
            {item.tag}
          </span>
        )}
      </div>
    );
  }

  if (item.artType === 'nursery-voucher') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/images/reward-nursery.jpg"
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute bottom-2 right-2 rounded-lg border border-[#d6b47c] bg-[#fef3c7]/95 px-2.5 py-1 text-center shadow-md backdrop-blur-sm">
          <p className="text-[10px] font-black leading-none text-[#451a03]">₹250</p>
          <p className="text-[9px] font-extrabold leading-tight text-[#14532d]">Voucher</p>
        </div>
      </div>
    );
  }

  if (item.artType === 'metro-pass') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/images/reward-metro.jpg"
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute bottom-2 right-2 rounded-lg bg-[#0d3b26]/85 px-2 py-0.5 text-[10px] font-bold text-[#bef264] shadow-sm backdrop-blur-sm">
          ₹150 Pass
        </div>
      </div>
    );
  }

  if (item.artType === 'tshirt') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/images/reward-tshirt.jpg"
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
    );
  }

  if (item.artType === 'certificate') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#fef9e7] via-[#fdf2ce] to-[#f4e4ad] transition-transform duration-500 group-hover:scale-105">
        <div className="relative flex h-[96px] w-[166px] flex-col items-center justify-center rounded-md border-[5px] border-[#8b5e3c] bg-[#fffef8] px-3 py-2 shadow-[0_8px_18px_rgba(92,58,24,0.28)]">
          <div className="absolute inset-1 border border-[#e5c97a]" />
          <p className="text-[7.5px] font-extrabold uppercase tracking-[0.12em] text-[#15803d]">
            EcoQuest
          </p>
          <p className="mt-0.5 text-center text-[10px] font-black leading-tight text-[#0d2329]">
            Certificate of
            <br />
            Environmental Impact
          </p>
          <div className="mt-2 h-[1.5px] w-16 bg-[#cbd5e1]" />
          <div className="absolute -bottom-1 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fef08a] bg-gradient-to-br from-[#facc15] to-[#b45309] shadow-md">
            <span className="text-[11px] font-black text-white">★</span>
          </div>
        </div>
      </div>
    );
  }

  if (item.artType === 'gardening-kit') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/images/reward-nursery.jpg"
          alt={item.title}
          className="h-full w-full scale-125 object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.35]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14532d]/45 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-[#14532d] shadow-sm backdrop-blur-sm">
          3 Pots + Trowel
        </span>
      </div>
    );
  }

  if (item.artType === 'bottle') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#dff7e8] via-[#ebf9f0] to-[#c9efda] transition-transform duration-500 group-hover:scale-105">
        <svg viewBox="0 0 140 132" className="h-[118px] w-auto drop-shadow-[0_12px_16px_rgba(6,78,59,0.28)]" aria-hidden="true">
          <defs>
            <linearGradient id="botGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#043f23" />
              <stop offset="35%" stopColor="#16803c" />
              <stop offset="65%" stopColor="#0f642c" />
              <stop offset="100%" stopColor="#032916" />
            </linearGradient>
          </defs>
          <rect x="52" y="10" width="36" height="16" rx="5" fill="#1e293b" />
          <rect x="57" y="25" width="26" height="8" fill="#cbd5e1" />
          <path d="M46 42 Q46 32 70 32 Q94 32 94 42 V108 Q94 120 70 120 Q46 120 46 108 Z" fill="url(#botGrad)" />
          <rect x="54" y="42" width="7" height="66" rx="3.5" fill="#86efac" opacity="0.28" />
          <path d="M70 58 C82 64 82 78 70 84 C58 78 58 64 70 58 Z" fill="#86efac" />
          <text x="70" y="99" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#dcfce7">
            EcoQuest
          </text>
        </svg>
      </div>
    );
  }

  // Solar Portable Charger
  return (
    <svg
      viewBox="0 0 240 132"
      className="h-full w-full transition-transform duration-500 group-hover:scale-110"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="spSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="spPanel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f3c7d" />
          <stop offset="50%" stopColor="#1d65b8" />
          <stop offset="100%" stopColor="#0a2957" />
        </linearGradient>
      </defs>
      <rect width="240" height="132" fill="url(#spSky)" />
      <circle cx="48" cy="28" r="24" fill="#fde047" opacity="0.7" />
      <rect x="0" y="96" width="240" height="36" fill="#78716c" opacity="0.55" />
      <g transform="translate(120, 66) rotate(-6)">
        <rect x="-72" y="-36" width="144" height="72" rx="8" fill="#1e293b" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="-64" y="-28" width="128" height="56" rx="4" fill="url(#spPanel)" />
        {[-32, 0, 32].map((lx) => (
          <line key={lx} x1={lx} y1="-28" x2={lx} y2="28" stroke="#dbeafe" strokeWidth="1.8" opacity="0.85" />
        ))}
        <line x1="-64" y1="0" x2="64" y2="0" stroke="#dbeafe" strokeWidth="1.8" opacity="0.85" />
        <circle cx="56" cy="20" r="3.5" fill="#4ade80" />
      </g>
    </svg>
  );
}
