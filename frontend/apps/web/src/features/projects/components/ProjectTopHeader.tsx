import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, ChevronDown, Search } from 'lucide-react';
import { CURRENT_USER } from '../../dashboard/data/dashboardData';

interface ProjectTopHeaderProps {
  onBack?: () => void;
  backLabel?: string;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

/**
 * Compact full-width top header for the standalone project creation flow
 * (completely hides the left dashboard sidebar).
 */
export default function ProjectTopHeader({
  onBack,
  backLabel = 'Back to Home',
  searchQuery = '',
  onSearchChange,
}: ProjectTopHeaderProps) {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/app/home');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#e2efe7] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* Left: EcoQuest Logo + Back to Dashboard */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <Link
            to="/app/home"
            className="group flex items-center gap-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
            aria-label="EcoQuest Dashboard Home"
          >
            <img
              src="/images/ecoquest-logo.png"
              alt="EcoQuest logo"
              className="h-9 w-9 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-[22px] font-extrabold tracking-tight text-[#0c2620]">
              EcoQuest
            </span>
          </Link>

          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e8dc] bg-[#f4fbf6] px-3 py-1.5 text-[12px] font-bold text-[#14532d] transition-colors hover:bg-[#e5f7ea]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span className="hidden sm:inline">{backLabel}</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>

        {/* Center Search */}
        <div className="relative hidden max-w-[440px] flex-1 md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4c676c]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search for projects, events, or communities..."
            aria-label="Search projects, events, or communities"
            className="h-10 w-full rounded-full border border-[#d6e7dd] bg-[#f4f9f6] pl-10 pr-16 text-[13.5px] text-[#0d2329] placeholder:text-[#667f83] focus:border-[#249940] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-[#d4e2da] bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-[#557075]">
            Ctrl K
          </kbd>
        </div>

        {/* Right: Notifications & Profile */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#1f3b40] hover:bg-[#eff8f2]"
            >
              <Bell className="h-[19px] w-[19px]" strokeWidth={2.2} />
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                1
              </span>
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-[44px] z-40 w-[260px] rounded-2xl border border-[#dcebe2] bg-white p-3.5 text-[12.5px] shadow-eco-hover">
                <p className="font-bold text-[#0d2329]">AI Tip Ready</p>
                <p className="mt-1 text-[#4a656a]">
                  Monsoon-ready native saplings get +20% EcoPoints bonus for new projects.
                </p>
              </div>
            )}
          </div>

          <Link
            to="/app/home"
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-[#f1f9f4]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16803c] to-[#064e3b] text-[12.5px] font-bold text-white ring-2 ring-[#ccefd6]">
              {CURRENT_USER.initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-[13px] font-bold leading-tight text-[#0d2329]">
                {CURRENT_USER.fullName}
              </p>
              <p className="text-[11px] font-medium text-[#526c70]">
                {CURRENT_USER.title} &bull; Level {CURRENT_USER.level}
              </p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-[#476065] sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}
