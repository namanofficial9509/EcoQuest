import { BadgeCheck, Calendar, Leaf, MapPin, Pencil, Share2 } from 'lucide-react';
import ContributorAvatar from '../../dashboard/components/ContributorAvatar';
import { CURRENT_USER } from '../../dashboard/data/dashboardData';
import type { ProfileState } from '../data/profileData';

interface ProfileHeroProps {
  profile: ProfileState;
  onEdit: () => void;
  onShare: () => void;
}

/**
 * Scenic nature-inspired profile hero banner matching the reference screenshot.
 * Keeps the bio strictly "Builder at EcoQuest ♻️".
 */
export default function ProfileHero({ profile, onEdit, onShare }: ProfileHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-[26px] border border-[#cde8d5] bg-[#0e3f28] p-5 text-white shadow-eco-card sm:p-7">
      <img
        src="/images/green-movement-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(6, 54, 30, 0.90) 0%, rgba(10, 68, 38, 0.72) 45%, rgba(12, 66, 38, 0.25) 78%, rgba(8, 52, 30, 0.14) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
          {/* Avatar with crisp green circular border + corner leaf badge */}
          <div className="relative shrink-0">
            <div className="rounded-full bg-gradient-to-br from-[#4ade80] to-[#15803d] p-[4px] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.45)]">
              <div className="overflow-hidden rounded-full bg-white p-1">
                <div className="h-[88px] w-[88px] overflow-hidden rounded-full sm:h-[104px] sm:w-[104px] [&>div]:h-full [&>div]:w-full">
                  <ContributorAvatar id="naman" size="lg" ringClass="ring-0" />
                </div>
              </div>
            </div>
            <span
              className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#22c55e] text-white shadow"
              aria-hidden="true"
            >
              <Leaf className="h-4 w-4 fill-white/30" strokeWidth={2.5} />
            </span>
          </div>

          {/* Identity & Metadata */}
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22a447]/90 px-3 py-0.5 text-[11.5px] font-extrabold text-white shadow-sm backdrop-blur-sm">
              <BadgeCheck className="h-3.5 w-3.5 text-[#d9f99d]" />
              <span>
                {CURRENT_USER.title} &bull; Level {CURRENT_USER.level}
              </span>
            </span>

            <h1 className="mt-1.5 flex flex-wrap items-center gap-2 text-[26px] font-black leading-tight tracking-[-0.02em] text-white sm:text-[34px]">
              <span>{profile.fullName}</span>
              <BadgeCheck className="h-6 w-6 shrink-0 fill-[#22c55e] text-white sm:h-7 sm:w-7" />
            </h1>

            <p className="mt-0.5 text-[14.5px] font-bold text-emerald-50 sm:text-[15.5px]">
              {profile.bio}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-semibold text-emerald-100/95">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#86efac]" />
                {profile.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#86efac]" />
                Joined {profile.joinedLabel}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-emerald-50">
              <span>
                <strong className="font-black text-white">{profile.followers}</strong> Followers
              </span>
              <span className="text-emerald-200/60">|</span>
              <span>
                <strong className="font-black text-white">{profile.following}</strong> Following
              </span>
            </div>
          </div>
        </div>

        {/* Actions: Edit Profile & Share Profile */}
        <div className="flex shrink-0 items-center gap-2.5 self-start md:self-end">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/90 bg-white px-4 text-[13px] font-extrabold text-[#0c2620] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-[#effaf2]"
          >
            <Pencil className="h-3.5 w-3.5 text-[#15803d]" />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            aria-label="Share Profile"
            title="Share Profile"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/90 bg-white text-[#0c2620] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-[#effaf2]"
          >
            <Share2 className="h-4 w-4 text-[#15803d]" />
          </button>
        </div>
      </div>
    </section>
  );
}
