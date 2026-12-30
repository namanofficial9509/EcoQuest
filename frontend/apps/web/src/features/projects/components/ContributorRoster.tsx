import { AnimatePresence, motion } from 'framer-motion';
import { Users } from 'lucide-react';
import type { ContributorFilter, ContributorRecord } from '../data/plantationManagementData';
import ContributorFilters from './ContributorFilters';
import ContributorCard from './ContributorCard';

interface ContributorRosterProps {
  contributors: ContributorRecord[];
  activeFilter: ContributorFilter;
  onFilterChange: (filter: ContributorFilter) => void;
  onConfirmWork: (contributor: ContributorRecord) => void;
  onReportNoShow: (contributor: ContributorRecord) => void;
  onPreviewEvidence: (contributor: ContributorRecord) => void;
}

/** Left full-column Contributor Roster & Work Verification section. */
export default function ContributorRoster({
  contributors,
  activeFilter,
  onFilterChange,
  onConfirmWork,
  onReportNoShow,
  onPreviewEvidence,
}: ContributorRosterProps) {
  const counts = {
    all: contributors.length,
    needs_signoff: contributors.filter((c) => c.status === 'needs_signoff').length,
    confirmed: contributors.filter((c) => c.status === 'confirmed').length,
    missing_or_noshow: contributors.filter(
      (c) => c.status === 'missing_proof' || c.status === 'no_show'
    ).length,
  };

  const visible = contributors.filter((c) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'needs_signoff') return c.status === 'needs_signoff';
    if (activeFilter === 'confirmed') return c.status === 'confirmed';
    return c.status === 'missing_proof' || c.status === 'no_show';
  });

  return (
    <section className="space-y-4 rounded-[24px] border-[1.5px] border-[#b4dcc2] bg-white p-5 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.18),0_2px_8px_rgba(10,62,36,0.05)] sm:p-6">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-[#e2efe6] pb-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
          <Users className="h-5 w-5" strokeWidth={2.5} />
        </span>
        <h2 className="text-[19px] font-extrabold text-[#0c2620] sm:text-[21px]">
          Contributor Roster &amp; Work Verification ({contributors.length} Joined)
        </h2>
      </div>

      <ContributorFilters active={activeFilter} onChange={onFilterChange} counts={counts} />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="space-y-3.5"
        >
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cde4d5] bg-[#f7fcf9] p-8 text-center">
              <p className="text-[14px] font-bold text-[#355156]">
                No contributors match this filter right now.
              </p>
              <button
                type="button"
                onClick={() => onFilterChange('all')}
                className="mt-3 rounded-full bg-[#127a34] px-4 py-1.5 text-[12.5px] font-bold text-white"
              >
                Show All Contributors
              </button>
            </div>
          ) : (
            visible.map((contributor) => (
              <ContributorCard
                key={contributor.id}
                contributor={contributor}
                onConfirmWork={onConfirmWork}
                onReportNoShow={onReportNoShow}
                onPreviewEvidence={onPreviewEvidence}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
