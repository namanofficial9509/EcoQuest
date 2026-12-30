import {
  Building2,
  Calendar,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
  Leaf,
  Users,
} from 'lucide-react';
import type { CommunityTab } from '../data/communityData';

interface CommunityCategoryTabsProps {
  active: CommunityTab;
  onChange: (tab: CommunityTab) => void;
}

const TABS: Array<{ id: CommunityTab; label: string; icon: typeof LayoutGrid }> = [
  { id: 'all', label: 'All Posts', icon: LayoutGrid },
  { id: 'following', label: 'Following', icon: Users },
  { id: 'organizations', label: 'Organizations', icon: Building2 },
  { id: 'eco-innovations', label: 'Eco-Innovations', icon: Leaf },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'qa', label: 'Q&A', icon: HelpCircle },
  { id: 'events', label: 'Events', icon: Calendar },
];

/** Horizontal filter tabs for the EcoChat Community feed. */
export default function CommunityCategoryTabs({
  active,
  onChange,
}: CommunityCategoryTabsProps) {
  return (
    <div
      className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5"
      role="tablist"
      aria-label="Community feed categories"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        const isInnovation = id === 'eco-innovations';
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] ${
              isActive
                ? 'bg-[#127a34] text-white shadow-[0_8px_18px_-8px_rgba(18,122,52,0.55)]'
                : isInnovation
                  ? 'border border-[#9fd4b2] bg-[#e2f8e8] text-[#14532d] hover:bg-[#cef2d7]'
                  : 'border border-[#dcebe2] bg-white text-[#23433a] hover:border-[#96d4aa] hover:bg-[#effaf2]'
            }`}
          >
            <Icon
              className={`h-3.5 w-3.5 ${
                isActive ? 'text-[#bef264]' : isInnovation ? 'text-[#15803d]' : 'text-[#4a656a]'
              }`}
              strokeWidth={2.4}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
