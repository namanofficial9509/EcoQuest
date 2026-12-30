import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  MapPin,
  Search,
  Sprout,
  Trophy,
  Users,
} from 'lucide-react';
import type { QuestItem, QuestRole } from '../data/questsData';

interface QuestCardProps {
  quest: QuestItem;
  onUpdateProgress: (quest: QuestItem) => void;
  onReviewClick: (quest: QuestItem) => void;
}

const ROLE_STYLES: Record<QuestRole, string> = {
  Initiator: 'border-[#bbf7d0] bg-[#dcfce7] text-[#14532d]',
  Contributor: 'border-[#bae6fd] bg-[#e0f2fe] text-[#0c4a6e]',
  Verifier: 'border-[#d9f99d] bg-[#ecfccb] text-[#365314]',
};

function RoleIcon({ icon }: { icon: QuestItem['roleIcon'] }) {
  const cls = 'h-3.5 w-3.5';
  if (icon === 'sprout') return <Sprout className={cls} />;
  if (icon === 'droplet') return <Droplets className={cls} />;
  if (icon === 'search') return <Search className={cls} />;
  return <Users className={cls} />;
}

/**
 * Reusable horizontal Quest Card with visually distinct Initiator, Contributor,
 * and Verifier (Peer Verification) role badges, live progress bar, reward info, and CTA.
 */
export default function QuestCard({ quest, onUpdateProgress, onReviewClick }: QuestCardProps) {
  const pct =
    quest.progressTotal > 0
      ? Math.min(100, Math.round((quest.progressCurrent / quest.progressTotal) * 100))
      : 0;

  const isPercentUnit = quest.progressUnit.startsWith('%');
  const progressText = isPercentUnit
    ? `${quest.progressCurrent}% Completed`
    : `${quest.progressCurrent}/${quest.progressTotal} ${quest.progressUnit}`;

  const statusPillClass =
    quest.status === 'completed'
      ? 'bg-[#dcfce7] text-[#14532d]'
      : quest.status === 'pending_verification'
      ? 'bg-[#fef9c3] text-[#854d0e]'
      : 'bg-white/95 text-[#0f3b26]';

  return (
    <article className="group flex flex-col gap-3.5 rounded-[22px] border border-[#dcebe2] bg-white p-3.5 shadow-eco-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-eco-hover sm:flex-row sm:items-center sm:p-4">
      {/* Thumbnail + Status Overlay */}
      <div className="relative h-[116px] w-full shrink-0 overflow-hidden rounded-2xl bg-[#eaf6ee] sm:h-[96px] sm:w-[162px]">
        <img
          src={quest.image}
          alt={quest.alt}
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            quest.imageClass ?? ''
          }`}
        />
        <span
          className={`absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm backdrop-blur-sm ${statusPillClass}`}
        >
          {quest.status === 'completed' && (
            <CheckCircle2 className="h-3 w-3 text-[#16a34a]" strokeWidth={2.6} />
          )}
          <span>{quest.statusLabel}</span>
        </span>
      </div>

      {/* Middle details */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[15.5px] font-extrabold leading-snug text-[#0d2329] sm:text-[16px]">
            {quest.title}
          </h3>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              ROLE_STYLES[quest.role]
            }`}
          >
            <RoleIcon icon={quest.roleIcon} />
            <span>{quest.role}</span>
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-[#4a656a]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1c7c41]" />
            <span>{quest.location}</span>
          </span>
          {quest.isUrgent ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-bold text-[#b45309]">
              <AlertTriangle className="h-3 w-3" />
              <span>{quest.dateLabel}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#dc2626]" />
              <span>{quest.dateLabel}</span>
            </span>
          )}
        </div>

        {/* Status / Progress Row */}
        {quest.status === 'completed' ? (
          <p className="mt-2.5 text-[12.5px] font-medium text-[#3b555a]">{quest.description}</p>
        ) : quest.status === 'pending_verification' ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#bbf7d0] bg-[#ecfccb] px-2.5 py-0.5 font-bold text-[#365314]">
              <Search className="h-3 w-3" />
              {progressText}
            </span>
            <span className="font-medium text-[#526c70]">
              &bull; {quest.peerVerificationNote}
            </span>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="h-2.5 flex-1 min-w-[120px] max-w-[230px] overflow-hidden rounded-full bg-[#e3ece7]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22a839] to-[#15803d] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="whitespace-nowrap text-[12px] font-bold text-[#14532d]">
              {progressText}
            </span>
          </div>
        )}
      </div>

      {/* Right reward & action column */}
      <div className="flex shrink-0 flex-row items-center justify-between gap-2 sm:w-[168px] sm:flex-col sm:items-stretch sm:justify-center">
        {quest.actionType === 'completed' ? (
          <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#e6f9ea] px-4 text-[13px] font-extrabold text-[#14532d]">
            <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={2.8} />
            <span>{quest.rewardHeadline}</span>
          </span>
        ) : (
          <>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#eef8f1] px-2.5 py-1.5 text-center">
              <Trophy className="h-4 w-4 shrink-0 text-[#15803d]" />
              <div className="text-left leading-tight">
                <p className="text-[11.5px] font-extrabold text-[#0d3b26]">
                  {quest.rewardHeadline}
                </p>
                {quest.rewardSubtext && (
                  <p className="text-[10px] font-medium text-[#4a656a]">{quest.rewardSubtext}</p>
                )}
              </div>
            </div>

            {quest.actionType === 'review' ? (
              <button
                type="button"
                onClick={() => onReviewClick(quest)}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#f5d07a] bg-[#fef3c7] px-3.5 text-[12.5px] font-bold text-[#92400e] transition-colors hover:bg-[#fde68a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Under Review</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onUpdateProgress(quest)}
                className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#168436] to-[#0e6325] px-4 text-[12.5px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(22,128,60,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#52c41a]"
              >
                <span>Update Progress</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
