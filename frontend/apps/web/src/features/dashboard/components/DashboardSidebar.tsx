import { Link, NavLink } from 'react-router-dom';
import { Compass, Gift, Globe, Home, MessageSquare, Plus, Trophy, ClipboardCheck, X } from 'lucide-react';

interface DashboardSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCreateProject: () => void;
}

const NAV_ITEMS = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/explore', label: 'Explore', icon: Compass },
  { to: '/app/quests', label: 'My Quests', icon: ClipboardCheck },
  { to: '/app/eco-world', label: 'My EcoWorld', icon: Globe },
  { to: '/app/community', label: 'Community', icon: MessageSquare },
  { to: '/app/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/app/rewards', label: 'Rewards', icon: Gift },
];

/**
 * Reusable dark forest-green EcoQuest sidebar shared across all logged-in /app/* pages.
 * Renders fixed on desktop and as a smooth slide-in drawer on tablet/mobile.
 */
export default function DashboardSidebar({
  mobileOpen,
  onCloseMobile,
  onCreateProject,
}: DashboardSidebarProps) {
  const sidebarBody = (
    <div className="relative flex h-full w-[240px] flex-col overflow-hidden bg-gradient-to-b from-[#073b24] via-[#063520] to-[#042416] text-white">
      {/* Subtle misty pine forest footer texture echoing the reference screenshot */}
      <img
        src="/images/collective-impact-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-56 w-full object-cover object-bottom opacity-35 mix-blend-lighten"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#062d1b]/30 via-[#063520]/85 to-[#063520]"
      />

      {/* Brand header */}
      <div className="relative z-10 flex items-center justify-between px-5 pb-6 pt-5">
        <Link
          to="/app/home"
          onClick={onCloseMobile}
          className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#78ea4e] rounded-lg"
        >
          <img
            src="/images/ecoquest-logo.png"
            alt="EcoQuest logo"
            className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_2px_8px_rgba(120,234,78,0.3)] transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-[22px] font-extrabold tracking-tight text-white">EcoQuest</span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Nav Links */}
      <nav className="relative z-10 flex-1 space-y-1.5 px-3" aria-label="Dashboard navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-4 py-2.5 text-[14.5px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#78ea4e] ${
                isActive
                  ? 'bg-[#d8f8ca] text-[#08381d] shadow-[0_8px_20px_-8px_rgba(120,234,78,0.45)]'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-[19px] w-[19px] shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'text-[#0a4622]' : 'text-white/80 group-hover:text-[#9cf07c]'
                  }`}
                  strokeWidth={2.2}
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom "Start a Project" promotional card */}
      <div className="relative z-10 mx-3 mb-5 mt-6 overflow-hidden rounded-2xl border border-emerald-300/20 bg-gradient-to-b from-[#0d5432]/85 to-[#093e24]/90 p-4 text-center shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)] backdrop-blur-sm">
        <img
          src="/images/step-action.png"
          alt="Start a green project"
          className="mx-auto h-16 w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)]"
        />
        <h3 className="mt-2 text-[15px] font-bold text-white">Start a Project</h3>
        <p className="mt-1 text-[11.5px] leading-snug text-emerald-100/80">
          Be an Initiator! Create a plantation, cleanup or awareness project in your area.
        </p>
        <button
          type="button"
          onClick={onCreateProject}
          className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#ccf7a8] px-3 text-[13px] font-bold text-[#093b1d] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#dafbb9] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} />
          <span>Create Project</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">{sidebarBody}</aside>

      {/* Mobile/Tablet overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
