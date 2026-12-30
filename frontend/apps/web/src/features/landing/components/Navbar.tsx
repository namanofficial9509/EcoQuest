import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** Minimal sticky top navigation bar matching the reference design: EcoQuest logo + wordmark left, Login + Get Started right. */
export default function Navbar() {
  return (
    <header className="relative z-40 w-full">
      <div className="mx-auto flex h-[88px] max-w-[1380px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left: EcoQuest Custom Logo & Enlarged Wordmark */}
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
          aria-label="EcoQuest Home"
        >
          <img
            src="/images/ecoquest-logo.png"
            alt="EcoQuest logo"
            className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(22,128,60,0.22)] transition-transform duration-300 group-hover:scale-105 sm:h-14 sm:w-14"
          />
          <span className="text-[28px] font-extrabold leading-none tracking-[-0.025em] text-[#0c2620] sm:text-[32px]">
            EcoQuest
          </span>
        </Link>

        {/* Right: Login + Get Started ONLY */}
        <nav className="flex items-center gap-3" aria-label="Primary actions">
          <Link
            to="/login"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#1a5e3b]/55 bg-white/75 px-5 text-[14px] font-semibold text-[#0d3b26] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0d4a2d] hover:bg-white hover:shadow-sm active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 sm:px-6"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#0b6136] to-[#063f25] px-5 text-[14px] font-semibold text-white shadow-eco-btn transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0f703f] hover:to-[#084c2e] hover:shadow-[0_14px_26px_-8px_rgba(8,76,46,0.52)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a] sm:px-6"
          >
            <span>Get Started</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
