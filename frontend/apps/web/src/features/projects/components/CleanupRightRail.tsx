import { useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Handshake,
  ShieldCheck,
} from 'lucide-react';
import {
  CLEANUP_PARTNERS,
  CLEANUP_VOLUNTEER_TASKS,
  type CleanupPartner,
} from '../data/cleanupPlannerData';

interface CleanupRightRailProps {
  onPartnerContact: (partner: CleanupPartner) => void;
  onViewAllPartners: () => void;
}

/**
 * Right Column for AI Cleanup Planner:
 * 1. EcoQuest AI Assistant dark-emerald card
 * 2. Potential Partners & Support (illustrative sample listings)
 * 3. Auto-Generated Volunteer Tasks timeline checklist
 */
export default function CleanupRightRail({
  onPartnerContact,
  onViewAllPartners,
}: CleanupRightRailProps) {
  const [checkedTasks, setCheckedTasks] = useState<string[]>(['participate']);

  const toggleTask = (id: string) => {
    setCheckedTasks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      {/* EcoQuest AI Assistant Banner Card */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0d5d33] via-[#094726] to-[#06321a] p-4 text-white shadow-[0_16px_32px_-14px_rgba(7,60,38,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-8 h-32 w-32 rounded-full bg-[#4ade80]/25 blur-[32px]"
        />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[16.5px] font-extrabold leading-tight">EcoQuest AI Assistant</h2>
              <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[#bef264]">
                AI
              </span>
            </div>
            <p className="mt-1 text-[12px] leading-snug text-emerald-100/85">
              Get intelligent suggestions for cleanup locations, resources, partners and better
              impact.
            </p>
          </div>

          <svg viewBox="0 0 76 76" className="h-16 w-16 shrink-0" aria-hidden="true">
            <path d="M38 22 V10" stroke="#86efac" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="30" cy="11" rx="9" ry="4.5" transform="rotate(-24 30 11)" fill="#4ade80" />
            <ellipse cx="46" cy="10" rx="9" ry="4.5" transform="rotate(24 46 10)" fill="#86efac" />
            <rect x="12" y="21" width="52" height="36" rx="18" fill="#f8fafc" />
            <rect x="19" y="28" width="38" height="22" rx="11" fill="#0d2329" />
            <circle cx="30" cy="39" r="4" fill="#5eead4" />
            <circle cx="46" cy="39" r="4" fill="#5eead4" />
            <path
              d="M34 45 Q38 48 42 45"
              stroke="#5eead4"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      </section>

      {/* Potential Partners & Support */}
      <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2),0_2px_8px_rgba(10,62,36,0.05)]">
        <div className="flex items-center justify-between gap-2 border-b border-[#dfeee4] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
              <Handshake className="h-5 w-5" strokeWidth={2.6} />
            </span>
            <h2 className="text-[14.5px] font-extrabold leading-tight text-[#0d2329]">
              Potential Partners &amp; Support
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAllPartners}
            className="inline-flex shrink-0 items-center gap-0.5 text-[11.5px] font-bold text-[#0e6b35] hover:underline"
          >
            <span>View All</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-1.5 text-[10.5px] font-medium text-[#5e777c]">
          Illustrative partner listings — outreach requires confirmation.
        </p>

        <div className="mt-2.5 space-y-2.5">
          {CLEANUP_PARTNERS.map((partner, idx) => (
            <div
              key={partner.id}
              className="rounded-2xl border-[1.5px] border-[#c5e2cf] bg-[#f3fbf6] p-3 transition-colors hover:border-[#86c99c] hover:bg-[#eaf9f0]"
            >
              <div className="flex items-start gap-2.5">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: partner.accentBg, color: partner.accentColor }}
                >
                  {idx === 0 ? (
                    <Building2 className="h-5 w-5" strokeWidth={2.6} />
                  ) : (
                    <ShieldCheck className="h-5 w-5" strokeWidth={2.6} />
                  )}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="flex items-center gap-1 text-[12.5px] font-extrabold text-[#0d2329]">
                    <span>{partner.name}</span>
                    <BadgeCheck className="h-4 w-4 shrink-0 fill-[#2563eb] text-white" />
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#4a656a]">
                    {partner.role}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-bold text-[#15803d] ring-1 ring-[#cce8d5]">
                  {partner.badgeText}
                </span>
                <button
                  type="button"
                  onClick={() => onPartnerContact(partner)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#127a34] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition-colors hover:bg-[#0c5624]"
                >
                  <span>Contact</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Auto-Generated Volunteer Tasks */}
      <section className="rounded-[22px] border-[1.5px] border-[#b4dcc2] bg-white p-4 shadow-[0_14px_30px_-14px_rgba(10,62,36,0.2),0_2px_8px_rgba(10,62,36,0.05)]">
        <div className="flex items-center gap-2.5 border-b border-[#dfeee4] pb-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#15803d]">
            <ClipboardCheck className="h-5 w-5" strokeWidth={2.6} />
          </span>
          <div>
            <h2 className="text-[15px] font-extrabold leading-tight text-[#0d2329]">
              Auto-Generated Volunteer Tasks
            </h2>
            <p className="text-[11px] text-[#526c70]">
              These tasks will be created for contributors:
            </p>
          </div>
        </div>

        <ul className="relative mt-4 space-y-3 pl-6">
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-[10px] top-3 w-0.5 bg-[#86efac]"
          />
          {CLEANUP_VOLUNTEER_TASKS.map((task) => {
            const checked = checkedTasks.includes(task.id);
            return (
              <li key={task.id} className="relative flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={`Toggle task ${task.label}`}
                  className={`absolute -left-6 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors ${
                    checked
                      ? 'border-[#16a34a] bg-[#16a34a] text-white'
                      : 'border-[#16a34a] bg-white text-transparent'
                  }`}
                >
                  {checked && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.8} />}
                </button>
                <span
                  className={`text-[12px] font-bold leading-snug ${
                    checked ? 'text-[#0d2329]' : 'text-[#355156]'
                  }`}
                >
                  {task.label}
                </span>
                <span className="shrink-0 rounded-full bg-[#eef8f1] px-2.5 py-0.5 text-[10px] font-bold text-[#14532d]">
                  {task.badge}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
