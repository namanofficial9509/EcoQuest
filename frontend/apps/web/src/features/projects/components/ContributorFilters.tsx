import { CheckCircle2, Clock, Flag } from 'lucide-react';
import type { ContributorFilter } from '../data/plantationManagementData';

interface ContributorFiltersProps {
  active: ContributorFilter;
  onChange: (filter: ContributorFilter) => void;
  counts: {
    all: number;
    needs_signoff: number;
    confirmed: number;
    missing_or_noshow: number;
  };
}

/** Interactive contributor status filter pills with live counts. */
export default function ContributorFilters({
  active,
  onChange,
  counts,
}: ContributorFiltersProps) {
  const pills: Array<{
    id: ContributorFilter;
    label: string;
    count: number;
    inactiveClass: string;
    icon?: 'clock' | 'check' | 'flag';
  }> = [
    {
      id: 'all',
      label: 'All',
      count: counts.all,
      inactiveClass: 'border-[#cde0d4] bg-[#f4fbf6] text-[#14532d] hover:bg-[#e5f8ea]',
    },
    {
      id: 'needs_signoff',
      label: 'Needs Sign-Off',
      count: counts.needs_signoff,
      inactiveClass: 'border-[#f7dfa0] bg-[#fff8e6] text-[#92400e] hover:bg-[#fef0c7]',
      icon: 'clock',
    },
    {
      id: 'confirmed',
      label: 'Confirmed',
      count: counts.confirmed,
      inactiveClass: 'border-[#b9e6c7] bg-[#eefaf1] text-[#14532d] hover:bg-[#dcfce7]',
      icon: 'check',
    },
    {
      id: 'missing_or_noshow',
      label: 'No-Show / Missing Proof',
      count: counts.missing_or_noshow,
      inactiveClass: 'border-[#f6c4c4] bg-[#fef2f2] text-[#991b1b] hover:bg-[#fee2e2]',
      icon: 'flag',
    },
  ];

  return (
    <div className="no-scrollbar flex flex-wrap items-center gap-2">
      {pills.map((p) => {
        const isActive = active === p.id;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] ${
              isActive
                ? 'border-[#127a34] bg-[#127a34] text-white shadow-sm'
                : p.inactiveClass
            }`}
          >
            {p.icon === 'clock' && (
              <Clock className={`h-3.5 w-3.5 ${isActive ? 'text-[#fde68a]' : 'text-[#b45309]'}`} />
            )}
            {p.icon === 'check' && (
              <CheckCircle2
                className={`h-3.5 w-3.5 ${isActive ? 'text-[#bef264]' : 'text-[#15803d]'}`}
              />
            )}
            {p.icon === 'flag' && (
              <Flag className={`h-3.5 w-3.5 ${isActive ? 'text-[#fecaca]' : 'text-[#dc2626]'}`} />
            )}
            <span>
              {p.label} ({p.count})
            </span>
          </button>
        );
      })}
    </div>
  );
}
