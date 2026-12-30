import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Coins,
  Flame,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react';
import {
  CURRENT_USER,
  INITIAL_NOTIFICATIONS,
  RECOMMENDED_OPPORTUNITIES,
  type NotificationItem,
} from '../data/dashboardData';

interface DashboardTopBarProps {
  ecoPoints: number;
  onOpenMobileMenu: () => void;
  onSearchSelect: (title: string) => void;
}

/**
 * Sticky logged-in Top Header featuring:
 * - Ctrl+K searchable project/opportunity bar with live dropdown
 * - Interactive notification bell popover with unread count & mark-all-read
 * - 6-Day Streak & EcoPoints pills
 * - Profile dropdown menu with avatar, level, quick links & Logout
 */
export default function DashboardTopBar({
  ecoPoints,
  onOpenMobileMenu,
  onSearchSelect,
}: DashboardTopBarProps) {
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredSearch = query.trim()
    ? RECOMMENDED_OPPORTUNITIES.filter(
        (o) =>
          o.title.toLowerCase().includes(query.trim().toLowerCase()) ||
          o.location.toLowerCase().includes(query.trim().toLowerCase()) ||
          o.category.toLowerCase().includes(query.trim().toLowerCase())
      )
    : RECOMMENDED_OPPORTUNITIES.slice(0, 3);

  // Ctrl+K shortcut to focus search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-[#e2efe7] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-7">
      {/* Left: Mobile hamburger + Global Search */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#dcebe2] bg-white text-[#0d3b26] hover:bg-[#f1faf4] lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-full max-w-[430px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4c676c]" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search projects, locations, or communities..."
            aria-label="Search projects, locations, or communities"
            className="h-10 w-full rounded-full border border-[#d6e7dd] bg-[#f4f9f6] pl-10 pr-16 text-[13.5px] text-[#0d2329] placeholder:text-[#667f83] transition-colors focus:border-[#249940] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-[#d4e2da] bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-[#557075] sm:inline-flex">
            Ctrl K
          </kbd>

          {/* Search dropdown results */}
          {searchOpen && (
            <div className="absolute left-0 right-0 top-[46px] z-40 overflow-hidden rounded-2xl border border-[#dcebe2] bg-white p-2 shadow-eco-hover">
              {filteredSearch.length > 0 ? (
                filteredSearch.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={() => {
                      onSearchSelect(item.title);
                      setQuery('');
                      setSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#effaf2]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#0d2329]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11.5px] text-[#557075]">{item.location}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#e6f7ea] px-2 py-0.5 text-[11px] font-bold text-[#147a32]">
                      +{item.points} EP
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-2.5 text-[12.5px] text-[#5c7479]">
                  No matching projects found for &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Bell, Streak, EP pill, Profile Dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#1f3b40] transition-colors hover:bg-[#eff8f2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
          >
            <Bell className="h-[19px] w-[19px]" strokeWidth={2.2} />
            {unreadCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-[46px] z-40 w-[300px] overflow-hidden rounded-2xl border border-[#dcebe2] bg-white shadow-eco-hover sm:w-[320px]">
              <div className="flex items-center justify-between border-b border-[#eaf2ed] px-4 py-3">
                <span className="text-[13.5px] font-bold text-[#0d2329]">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[11.5px] font-semibold text-[#15803d] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#f0f6f2]">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 text-[12.5px] ${n.unread ? 'bg-[#f2fbf5]' : 'bg-white'}`}
                  >
                    <p className="font-medium leading-snug text-[#0d2329]">{n.title}</p>
                    <p className="mt-1 text-[11px] text-[#5e777c]">{n.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Streak Pill */}
        <div className="hidden items-center gap-1.5 rounded-full border border-[#fde4be] bg-gradient-to-r from-[#fff8ec] to-[#ffefd4] px-3.5 py-1.5 text-[13px] font-bold text-[#854007] shadow-sm sm:inline-flex">
          <Flame className="h-4 w-4 fill-[#f97316] text-[#ea580c]" />
          <span>{CURRENT_USER.streakDays}-Day Streak</span>
        </div>

        {/* EcoPoints Pill */}
        <div className="hidden items-center gap-1.5 rounded-full border border-[#f5e39e] bg-gradient-to-r from-[#fffbeb] to-[#fef3c7] px-3.5 py-1.5 text-[13px] font-extrabold text-[#163322] shadow-sm md:inline-flex">
          <Coins className="h-4 w-4 fill-[#facc15] text-[#ca8a04]" />
          <span>{ecoPoints.toLocaleString()} EP</span>
        </div>

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-[#f1f9f4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60"
            aria-expanded={profileOpen}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16803c] to-[#064e3b] text-[12.5px] font-bold text-white shadow-sm ring-2 ring-[#ccefd6]">
              {CURRENT_USER.initials}
            </div>
            <div className="hidden text-left xl:block">
              <p className="text-[13px] font-bold leading-tight text-[#0d2329]">
                {CURRENT_USER.fullName}
              </p>
              <p className="text-[11px] font-medium text-[#526c70]">
                {CURRENT_USER.title} &bull; Level {CURRENT_USER.level}
              </p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-[#476065] sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-[50px] z-40 w-[220px] overflow-hidden rounded-2xl border border-[#dcebe2] bg-white p-1.5 shadow-eco-hover">
              <div className="border-b border-[#eaf2ed] px-3 py-2 xl:hidden">
                <p className="text-[13px] font-bold text-[#0d2329]">{CURRENT_USER.fullName}</p>
                <p className="text-[11px] text-[#526c70]">
                  {CURRENT_USER.title} &bull; Level {CURRENT_USER.level}
                </p>
              </div>
              <Link
                to="/app/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#1b383d] hover:bg-[#effaf2]"
              >
                <User className="h-4 w-4 text-[#16803c]" />
                <span>My Profile &amp; Quests</span>
              </Link>
              <Link
                to="/app/rewards"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#1b383d] hover:bg-[#effaf2]"
              >
                <Settings className="h-4 w-4 text-[#16803c]" />
                <span>Rewards &amp; Badges</span>
              </Link>
              <div className="my-1 border-t border-[#eaf2ed]" />
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-[#dc2626] hover:bg-[#fef2f2]"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
