import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardCheck } from 'lucide-react';
import {
  INITIAL_QUESTS,
  type QuestFilterTab,
  type QuestItem,
} from '../data/questsData';
import type { DashboardOutletContext } from './DashboardLayout';
import QuestFilters from './QuestFilters';
import QuestCard from './QuestCard';
import ContributionWidget from './ContributionWidget';
import StreakWidget from './StreakWidget';
import RecentAchievements from './RecentAchievements';

/**
 * EcoQuest My Quests Page (/app/quests):
 * - Reuses DashboardLayout (sidebar/header/search/notifications/streak/EP/profile).
 * - Interactive 4-tab quest filters with live counts.
 * - Live progress updates (trees, saplings, cleanup percentage) with EcoPoints updates.
 * - Distinct Initiator, Contributor, and Verifier (Peer Verification) roles.
 * - Reusable right sidebar: ContributionWidget, StreakWidget, RecentAchievements.
 */
export default function MyQuestsPage() {
  const navigate = useNavigate();
  const { addEcoPoints, showToast } = useOutletContext<DashboardOutletContext>();

  const [quests, setQuests] = useState<QuestItem[]>(INITIAL_QUESTS);
  const [activeTab, setActiveTab] = useState<QuestFilterTab>('all');
  const [bonusPoints, setBonusPoints] = useState(0);

  const counts = useMemo(
    () => ({
      all: quests.length,
      in_progress: quests.filter((q) => q.status === 'in_progress').length,
      pending_verification: quests.filter((q) => q.status === 'pending_verification').length,
      completed: quests.filter((q) => q.status === 'completed').length,
    }),
    [quests]
  );

  const visibleQuests = useMemo(
    () => (activeTab === 'all' ? quests : quests.filter((q) => q.status === activeTab)),
    [activeTab, quests]
  );

  const handleUpdateProgress = (target: QuestItem) => {
    if (target.id === 'plant-5-trees') {
      navigate('/app/projects/manage/plantation');
      return;
    }
    if (target.id === 'yamuna-lake-cleanup') {
      navigate('/app/projects/manage/cleanup');
      return;
    }
    if (target.id === 'water-8-saplings') {
      navigate('/app/projects/manage/watering');
      return;
    }
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id !== target.id || q.status !== 'in_progress') return q;

        const step = q.progressUnit.startsWith('%') ? 20 : 1;
        const nextVal = Math.min(q.progressTotal, q.progressCurrent + step);
        const completed = nextVal >= q.progressTotal;

        if (completed) {
          addEcoPoints(q.rewardPoints);
          setBonusPoints((b) => b + q.rewardPoints);
          showToast(`Completed "${q.title}"! +${q.rewardPoints} EcoPoints earned.`);
          return {
            ...q,
            progressCurrent: nextVal,
            status: 'completed',
            statusLabel: 'Completed',
            actionType: 'completed',
            dateLabel: 'Completed today',
            description: `Successfully completed ${q.progressTotal} ${q.progressUnit.replace('% ', '').toLowerCase()}.`,
          };
        }

        const incEP = q.id === 'water-8-saplings' ? 5 : 20;
        addEcoPoints(incEP);
        setBonusPoints((b) => b + incEP);
        showToast(
          `Updated "${q.title}" to ${nextVal}${q.progressUnit.startsWith('%') ? '%' : `/${q.progressTotal} ${q.progressUnit}`} (+${incEP} EP).`
        );
        return { ...q, progressCurrent: nextVal };
      })
    );
  };

  const handleReviewClick = (quest: QuestItem) => {
    showToast(
      `Peer verification for "${quest.title}" (${quest.progressCurrent}/${quest.progressTotal} audits) is currently awaiting review.`
    );
  };

  return (
    <div className="space-y-4">
      {/* Scenic Forest Hero Header with crisp explicit inline gradient */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#dcebe2] bg-[#e9f7ee] px-5 py-5 shadow-eco-card sm:px-6 sm:py-6">
        <img
          src="/images/green-movement-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(244, 252, 247, 0.97) 0%, rgba(236, 250, 242, 0.90) 44%, rgba(220, 245, 232, 0.42) 72%, rgba(210, 240, 224, 0.10) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[540px]">
          <h1 className="flex items-center gap-2.5 text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[34px]">
            <span>My Quests</span>
            <ClipboardCheck className="h-7 w-7 text-[#188c3b]" strokeWidth={2.4} />
          </h1>
          <p className="mt-1 text-[14px] leading-relaxed text-[#24483a] sm:text-[15px]">
            Track your joined projects, contributions and verification tasks.
          </p>
        </div>
      </section>

      {/* Main Column + Reusable Right Sidebar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <QuestFilters activeTab={activeTab} onChange={setActiveTab} counts={counts} />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-3.5"
            >
              {visibleQuests.length === 0 ? (
                <div className="rounded-3xl border border-[#dcebe2] bg-white p-10 text-center shadow-eco-card">
                  <p className="text-[15px] font-bold text-[#0d2329]">
                    No quests in this category right now.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="mt-3 rounded-full bg-[#0f6c30] px-5 py-2 text-[13px] font-bold text-white hover:bg-[#0b5224]"
                  >
                    View All Quests
                  </button>
                </div>
              ) : (
                visibleQuests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    onUpdateProgress={handleUpdateProgress}
                    onReviewClick={handleReviewClick}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="space-y-5 xl:col-span-4">
          <ContributionWidget bonusPoints={bonusPoints} />
          <StreakWidget />
          <RecentAchievements />
        </div>
      </div>
    </div>
  );
}
