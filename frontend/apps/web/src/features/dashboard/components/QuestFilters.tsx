import { CheckCircle2, Clock, Layers, ShieldCheck } from 'lucide-react';
import type { QuestFilterTab } from '../data/questsData';

interface QuestFiltersProps {
  activeTab: QuestFilterTab;
  onChange: (tab: QuestFilterTab) => void;
  counts: {
    all: number;
    in_progress: number;
    pending_verification: number;
    completed: number;
  };
}

/** Reusable 4-tab filter strip displaying live quest counts. */
export default function QuestFilters({ activeTab, onChange, counts }: QuestFiltersProps) {
  const tabs: Array<{ id: QuestFilterTab; label: string; icon: typeof Layers }> = [
    { id: 'all', label: `All Quests (${counts.all})`, icon: Layers },
    { id: 'in_progress', label: `In Progress (${counts.in_progress})`, icon: Clock },
    {
      id: 'pending_verification',
      label: `Pending Verification (${counts.pending_verification})`,
      icon: ShieldCheck,
    },
    { id: 'completed', label: `Completed (${counts.completed})`, icon: CheckCircle2 },
  ];

  return (
    <div
      className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5"
      role="tablist"
      aria-label="Quest status filters"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16803c]/60 ${
              active
                ? 'bg-[#0f6c30] text-white shadow-[0_8px_18px_-8px_rgba(15,108,48,0.55)]'
                : 'border border-[#dcebe2] bg-white text-[#23433a] hover:border-[#9ed6b0] hover:bg-[#effaf2]'
            }`}
          >
            <Icon
              className={`h-4 w-4 ${active ? 'text-[#bef264]' : 'text-[#15803d]'}`}
              strokeWidth={2.2}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
