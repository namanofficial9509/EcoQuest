import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MapPin, X } from 'lucide-react';
import type { DashboardOutletContext } from '../../dashboard/components/DashboardLayout';
import {
  INITIAL_PROFILE,
  PROFILE_PROJECTS,
  type ProfileState,
  type ProfileTab,
} from '../data/profileData';
import ProfileHero from './ProfileHero';
import ProfileNavigationTabs from './ProfileNavigationTabs';
import EnvironmentalStats from './EnvironmentalStats';
import LevelProgressCard from './LevelProgressCard';
import EcoWorldPreviewCard from './EcoWorldPreviewCard';
import ActiveStreakCard from './ActiveStreakCard';
import EnvironmentalImpactCard from './EnvironmentalImpactCard';
import AchievementGrid from './AchievementGrid';
import ContributionAnalytics from './ContributionAnalytics';
import RecentActivityTimeline from './RecentActivityTimeline';

/**
 * EcoQuest My Profile Page (/app/profile).
 * Reuses DashboardLayout (sidebar & top bar untouched).
 * Strictly preserves bio "Builder at EcoQuest ♻️" and exactly SIX tabs (no Settings).
 */
export default function ProfilePage() {
  const { ecoPoints, showToast } = useOutletContext<DashboardOutletContext>();

  const [profile, setProfile] = useState<ProfileState>(INITIAL_PROFILE);
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [editOpen, setEditOpen] = useState(false);

  const [draftName, setDraftName] = useState(profile.fullName);
  const [draftBio, setDraftBio] = useState(profile.bio);
  const [draftLocation, setDraftLocation] = useState(profile.location);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const openEdit = () => {
    setDraftName(profile.fullName);
    setDraftBio(profile.bio);
    setDraftLocation(profile.location);
    setEditOpen(true);
  };

  const saveEdit = () => {
    if (!draftName.trim()) {
      showToast('Name cannot be empty.');
      return;
    }
    setProfile((prev) => ({
      ...prev,
      fullName: draftName.trim(),
      bio: draftBio.trim() || 'Builder at EcoQuest ♻️',
      location: draftLocation.trim() || 'Delhi, India',
    }));
    setEditOpen(false);
    showToast('Profile updated (demo frontend state).');
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/app/profile`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${profile.fullName} — EcoQuest`, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showToast('Profile link copied to clipboard!');
        return;
      }
    } catch {
      // Fallback toast below
    }
    showToast(`Profile URL: ${url}`);
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <ProfileHero profile={profile} onEdit={openEdit} onShare={handleShare} />

      {/* 6 Navigation Tabs (directly beneath hero & above stats, NO Settings tab) */}
      <ProfileNavigationTabs active={activeTab} onChange={setActiveTab} />

      {/* Dynamic Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {activeTab === 'overview' && (
            <>
              {/* Stats + Level Progress Row */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-9">
                  <EnvironmentalStats ecoPoints={ecoPoints} />
                </div>
                <div className="xl:col-span-3">
                  <LevelProgressCard />
                </div>
              </div>

              {/* EcoWorld + Streak/Impact + Badges Row */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-5">
                  <EcoWorldPreviewCard />
                </div>
                <div className="space-y-4 xl:col-span-4">
                  <ActiveStreakCard />
                  <EnvironmentalImpactCard />
                </div>
                <div className="xl:col-span-3">
                  <AchievementGrid compact onViewAll={() => setActiveTab('badges')} />
                </div>
              </div>

              {/* Contribution Analytics + Recent Activity Row */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-7">
                  <ContributionAnalytics />
                </div>
                <div className="xl:col-span-5">
                  <RecentActivityTimeline compact onViewAll={() => setActiveTab('activity')} />
                </div>
              </div>
            </>
          )}

          {activeTab === 'activity' && <RecentActivityTimeline compact={false} />}

          {activeTab === 'projects' && (
            <section className="rounded-[22px] border border-[#dcebe2] bg-white p-5 shadow-eco-card">
              <h2 className="text-[18px] font-extrabold text-[#0d2329]">My Active Projects</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                {PROFILE_PROJECTS.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#dcebe2] bg-[#f8fcfa]"
                  >
                    <img
                      src={proj.image}
                      alt={proj.title}
                      className={`h-32 w-full object-cover ${
                        proj.id === 'pp-3' ? 'object-right' : ''
                      }`}
                    />
                    <div className="flex flex-1 flex-col p-4">
                      <span className="w-fit rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#14532d]">
                        {proj.role} &bull; {proj.status}
                      </span>
                      <h3 className="mt-2 text-[14.5px] font-extrabold text-[#0d2329]">
                        {proj.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-[#526c70]">
                        <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
                        {proj.location}
                      </p>
                      <p className="mt-2 text-[12px] font-bold text-[#14532d]">{proj.progress}</p>
                      <Link
                        to={proj.route}
                        className="mt-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#127a34] px-4 text-[12px] font-bold text-white hover:bg-[#0c5624]"
                      >
                        <span>Manage Project</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'ecoworld' && (
            <div className="space-y-4">
              <EcoWorldPreviewCard />
              <EnvironmentalImpactCard />
            </div>
          )}

          {activeTab === 'badges' && <AchievementGrid compact={false} />}

          {activeTab === 'contributions' && (
            <div className="space-y-4">
              <EnvironmentalStats ecoPoints={ecoPoints} />
              <ContributionAnalytics />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Edit Profile Modal (persists in frontend mock state) */}
      <AnimatePresence>
        {editOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditOpen(false)}
              className="fixed inset-0 bg-[#051d13]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              role="dialog"
              aria-modal="true"
              className="relative z-10 w-full max-w-[440px] rounded-[26px] border border-white bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit profile"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f5f4]"
              >
                <X className="h-4 w-4" />
              </button>

              <h2 className="text-[20px] font-extrabold text-[#0c2620]">Edit Profile</h2>
              <p className="mt-0.5 text-[12px] text-[#526c70]">
                Updates frontend demo state only (no backend connected).
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="pf-name" className="mb-1 block text-[12px] font-bold">
                    Full Name
                  </label>
                  <input
                    id="pf-name"
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#cde0d4] bg-[#f9fcfa] px-3 text-[13px] font-semibold"
                  />
                </div>
                <div>
                  <label htmlFor="pf-bio" className="mb-1 block text-[12px] font-bold">
                    Bio
                  </label>
                  <input
                    id="pf-bio"
                    type="text"
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#cde0d4] bg-[#f9fcfa] px-3 text-[13px]"
                  />
                </div>
                <div>
                  <label htmlFor="pf-loc" className="mb-1 block text-[12px] font-bold">
                    Location
                  </label>
                  <input
                    id="pf-loc"
                    type="text"
                    value={draftLocation}
                    onChange={(e) => setDraftLocation(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#cde0d4] bg-[#f9fcfa] px-3 text-[13px]"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="h-10 rounded-full border border-[#d3e2da] bg-white px-5 text-[13px] font-bold text-[#274247]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveEdit}
                  className="h-10 rounded-full bg-[#127a34] px-6 text-[13px] font-extrabold text-white hover:bg-[#0c5624]"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
