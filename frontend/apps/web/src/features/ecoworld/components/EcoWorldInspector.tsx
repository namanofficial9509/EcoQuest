import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Droplets,
  Hash,
  Heart,
  MapPin,
  Recycle,
  ShieldCheck,
  Sprout,
  Sun,
  TreePine,
  Users,
  Wind,
  X,
} from 'lucide-react';
import type { SelectedWorldObject } from '../data/ecoWorldData';

interface EcoWorldInspectorProps {
  selected: SelectedWorldObject | null;
  onClose: () => void;
}

/** Slide-in frosted-glass inspector showing details for clicked 3D EcoWorld objects. */
export default function EcoWorldInspector({ selected, onClose }: EcoWorldInspectorProps) {
  return (
    <AnimatePresence>
      {selected && (
        <motion.aside
          key={`${selected.kind}-${selected.data.id}`}
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 32 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-20 right-4 top-[84px] z-30 flex w-[calc(100%-2rem)] max-w-[356px] flex-col overflow-hidden rounded-[24px] border border-white/90 bg-white/92 shadow-[0_24px_56px_-18px_rgba(4,34,20,0.34)] backdrop-blur-xl sm:bottom-6 sm:right-5 sm:top-[88px]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#eef4f0] text-[#0d2329] hover:bg-[#dcebe2]"
          >
            <X className="h-4 w-4" strokeWidth={2.6} />
          </button>

          <div className="flex-1 overflow-y-auto p-5">
            {/* TREE INSPECTOR */}
            {selected.kind === 'tree' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 pr-8">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      selected.data.stage === 'pending'
                        ? 'bg-[#e0f2fe] text-[#0284c7]'
                        : 'bg-[#dcfce7] text-[#15803d]'
                    }`}
                  >
                    {['pending', 'seed', 'sprout'].includes(selected.data.stage) ? (
                      <Sprout className="h-6 w-6" />
                    ) : (
                      <TreePine className="h-6 w-6" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
                        selected.data.stage === 'pending'
                          ? 'bg-[#e0f2fe] text-[#0369a1]'
                          : selected.data.needsMaintenanceForMilestone
                            ? 'bg-[#fef3c7] text-[#92400e]'
                            : 'bg-[#dcfce7] text-[#14532d]'
                      }`}
                    >
                      {selected.data.stageLabel}
                    </span>
                    <h2 className="mt-1 text-[17px] font-extrabold leading-tight text-[#0d2329]">
                      {selected.data.label}
                    </h2>
                    <p className="text-[12px] italic text-[#526c70]">
                      {selected.data.species} ({selected.data.scientificName})
                    </p>
                  </div>
                </div>

                {selected.data.needsMaintenanceForMilestone && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#fcd34d] bg-[#fef9c3] p-3 text-[11.5px] font-semibold text-[#854d0e]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" />
                    <span>{selected.data.stageReason}</span>
                  </div>
                )}

                {selected.data.stage === 'pending' && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-3 text-[11.5px] font-semibold text-[#0c4a6e]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                    <span>{selected.data.stageReason}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 text-[12px]">
                  <div className="col-span-2 flex items-center justify-between rounded-xl border border-[#dcece2] bg-[#f4fbf6] px-2.5 py-2">
                    <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#526c70]">
                      <Hash className="h-3.5 w-3.5 text-[#15803d]" />
                      Unique Tree ID
                    </span>
                    <span className="font-mono text-[11px] font-extrabold text-[#14532d]">
                      {selected.data.id}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#f4fbf6] p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[#526c70]">
                      <Calendar className="h-3 w-3 text-[#15803d]" />
                      Planted
                    </p>
                    <p className="mt-0.5 font-extrabold text-[#0d2329]">
                      {selected.data.plantedDate}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#f4fbf6] p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[#526c70]">
                      <Clock className="h-3 w-3 text-[#15803d]" />
                      Survival Age
                    </p>
                    <p className="mt-0.5 font-extrabold text-[#0d2329]">
                      {selected.data.daysAlive} days
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl bg-[#f4fbf6] p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[#526c70]">
                      <MapPin className="h-3 w-3 text-[#15803d]" />
                      Location &amp; GPS Coordinates
                    </p>
                    <p className="mt-0.5 font-extrabold text-[#0d2329]">
                      {selected.data.location}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] font-semibold text-[#3f6457]">
                      {selected.data.gpsCoords}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl bg-[#f4fbf6] p-2.5">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[#526c70]">
                      <ShieldCheck className="h-3 w-3 text-[#15803d]" />
                      Verification &amp; Last Checked
                    </p>
                    <p className="mt-0.5 text-[11.5px] font-extrabold text-[#0d2329]">
                      {selected.data.verificationStatus === 'verified'
                        ? 'Verified Record'
                        : 'Pending Verification'}
                      {selected.data.lastVerifiedDate ? ` • ${selected.data.lastVerifiedDate}` : ''}
                    </p>
                    {selected.data.lastVerifiedAction && (
                      <p className="mt-0.5 text-[11px] font-medium text-[#3e5c54]">
                        {selected.data.lastVerifiedAction}
                      </p>
                    )}
                    {selected.data.nextMaintenanceDue && (
                      <p className="mt-1 inline-block rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#92400e]">
                        Next Due: {selected.data.nextMaintenanceDue}
                      </p>
                    )}
                  </div>
                </div>

                {/* Health Bar */}
                <div>
                  <div className="flex items-center justify-between text-[12px] font-extrabold">
                    <span className="flex items-center gap-1 text-[#0d2329]">
                      <Heart className="h-3.5 w-3.5 text-[#15803d]" /> Health Status
                    </span>
                    <span className="text-[#15803d]">{selected.data.healthPct}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#e3ece7]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#22c55e] to-[#15803d]"
                      style={{ width: `${selected.data.healthPct}%` }}
                    />
                  </div>
                </div>

                {/* 1-Year Milestone Progress */}
                {selected.data.stage !== 'pending' && selected.data.daysAlive < 365 && (
                  <div className="rounded-xl border border-[#c6e8d0] bg-[#eefaf1] p-3">
                    <div className="flex items-center justify-between text-[11.5px] font-extrabold text-[#14532d]">
                      <span>1-Year Milestone Progress</span>
                      <span>{selected.data.progressToOneYear}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#16a34a]"
                        style={{ width: `${selected.data.progressToOneYear}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium text-[#2c5243]">
                      {selected.data.daysToOneYear} days remaining (requires 3+ verified
                      maintenance checks).
                    </p>
                  </div>
                )}

                {/* Maintenance History */}
                <div>
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">
                    Verified Maintenance Records ({selected.data.maintenanceCount})
                  </h3>
                  {selected.data.maintenanceHistory.length === 0 ? (
                    <p className="mt-1.5 text-[11.5px] text-[#526c70]">
                      No verified maintenance logs recorded yet.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {selected.data.maintenanceHistory.map((m) => (
                        <li
                          key={m.id}
                          className="rounded-xl border border-[#e0efe5] bg-white p-2.5 text-[11.5px]"
                        >
                          <div className="flex items-center justify-between font-bold text-[#14532d]">
                            <span>{m.type}</span>
                            <span className="text-[10.5px] text-[#526c70]">{m.date}</span>
                          </div>
                          <p className="mt-0.5 text-[#3e5c54]">{m.note}</p>
                          <p className="mt-0.5 text-[10px] font-semibold text-[#15803d]">
                            Verified by {m.verifiedBy}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* WATER SEGMENT INSPECTOR */}
            {selected.kind === 'water' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 pr-8">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0284c7]">
                    <Droplets className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="inline-block rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369a1]">
                      River Segment Restoration
                    </span>
                    <h2 className="mt-1 text-[17px] font-extrabold text-[#0d2329]">
                      {selected.data.name}
                    </h2>
                    <p className="text-[12px] text-[#526c70]">{selected.data.location}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-3">
                  <div className="flex items-center justify-between text-[12px] font-extrabold text-[#0c4a6e]">
                    <span>Local Restoration Progress</span>
                    <span>{selected.data.restorationPct}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#0284c7]"
                      style={{ width: `${selected.data.restorationPct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10.5px] text-[#355c72]">
                    Restoration is tracked per local segment — one drive never marks the entire
                    river clean.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-[12px]">
                  <div className="rounded-xl bg-[#f4fbf6] p-2.5">
                    <p className="text-[10px] font-bold text-[#526c70]">Waste Removed</p>
                    <p className="mt-0.5 text-[15px] font-black text-[#0d2329]">
                      {selected.data.wasteRemovedKg} kg
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#f4fbf6] p-2.5">
                    <p className="text-[10px] font-bold text-[#526c70]">Verified Drives</p>
                    <p className="mt-0.5 text-[15px] font-black text-[#0d2329]">
                      {selected.data.verifiedCleanups}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">
                    Ecosystem Elements
                  </h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.data.biodiversityUnlocked.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 rounded-full bg-[#e6f7eb] px-2.5 py-1 text-[11px] font-bold text-[#14532d]"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[#15803d]" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">Cleanup History</h3>
                  <ul className="mt-2 space-y-2">
                    {selected.data.history.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-[#e0efe5] bg-white px-3 py-2 text-[11.5px]"
                      >
                        <div>
                          <p className="font-bold text-[#0d2329]">{h.wasteKg} kg removed</p>
                          <p className="text-[10.5px] text-[#526c70]">
                            {h.participants} volunteers &bull; {h.organizer}
                          </p>
                        </div>
                        <span className="text-[10.5px] font-bold text-[#0369a1]">{h.date}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* RECYCLING HUB INSPECTOR */}
            {selected.kind === 'recycling' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 pr-8">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#15803d]">
                    <Recycle className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="inline-block rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#14532d]">
                      {selected.data.tierLabel}
                    </span>
                    <h2 className="mt-1 text-[17px] font-extrabold text-[#0d2329]">
                      {selected.data.name}
                    </h2>
                    <p className="text-[12px] font-bold text-[#15803d]">
                      {selected.data.totalRecycledKg} kg verified waste recycled
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">Waste Categories</h3>
                  {selected.data.categories.map((cat) => {
                    const pct = Math.round((cat.kg / selected.data.totalRecycledKg) * 100);
                    return (
                      <div key={cat.label}>
                        <div className="flex justify-between text-[11.5px] font-bold">
                          <span className="text-[#284449]">{cat.label}</span>
                          <span className="text-[#0d2329]">
                            {cat.kg} kg ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#e6eeea]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div>
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">
                    Contribution History
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {selected.data.history.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-[#e0efe5] bg-white px-3 py-2 text-[11.5px]"
                      >
                        <div>
                          <p className="font-bold text-[#0d2329]">{h.item}</p>
                          <p className="text-[10.5px] text-[#526c70]">{h.date}</p>
                        </div>
                        <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
                          {h.kg} kg
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* AWARENESS PAVILION INSPECTOR */}
            {selected.kind === 'awareness' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 pr-8">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#b45309]">
                    <BookOpen className="h-6 w-6" />
                  </span>
                  <div>
                    <span className="inline-block rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#92400e]">
                      {selected.data.tierLabel}
                    </span>
                    <h2 className="mt-1 text-[17px] font-extrabold text-[#0d2329]">
                      {selected.data.name}
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[#fffbeb] p-3">
                    <p className="text-[10px] font-bold text-[#92400e]">Verified Campaigns</p>
                    <p className="text-[18px] font-black text-[#0d2329]">
                      {selected.data.verifiedCampaigns}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#fffbeb] p-3">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[#92400e]">
                      <Users className="h-3 w-3" /> People Reached
                    </p>
                    <p className="text-[18px] font-black text-[#0d2329]">
                      {selected.data.peopleReached}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">Unlocked Features</h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selected.data.unlockedFeatures.map((feat) => (
                      <span
                        key={feat}
                        className="inline-flex items-center gap-1 rounded-full bg-[#eefaf1] px-2.5 py-1 text-[11px] font-bold text-[#14532d]"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[#15803d]" />
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[12.5px] font-extrabold text-[#0d2329]">Campaign History</h3>
                  <ul className="mt-2 space-y-2">
                    {selected.data.history.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-[#e0efe5] bg-white px-3 py-2 text-[11.5px]"
                      >
                        <div>
                          <p className="font-bold text-[#0d2329]">{h.campaign}</p>
                          <p className="text-[10.5px] text-[#526c70]">{h.date}</p>
                        </div>
                        <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400e]">
                          {h.reached} reached
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* SUSTAINABLE INFRASTRUCTURE INSPECTOR */}
            {selected.kind === 'infrastructure' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 pr-8">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
                    {selected.data.type === 'Wind Energy' ? (
                      <Wind className="h-6 w-6" />
                    ) : (
                      <Sun className="h-6 w-6" />
                    )}
                  </span>
                  <div>
                    <span className="inline-block rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369a1]">
                      {selected.data.type}
                    </span>
                    <h2 className="mt-1 text-[17px] font-extrabold text-[#0d2329]">
                      {selected.data.name}
                    </h2>
                    <p className="text-[12px] font-bold text-[#15803d]">
                      {selected.data.outputLabel}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#dcece2] bg-[#f4fbf6] p-3 text-[12px]">
                  <p className="flex items-center gap-1 text-[10.5px] font-bold text-[#526c70]">
                    <Hash className="h-3.5 w-3.5 text-[#15803d]" />
                    Infrastructure ID
                  </p>
                  <p className="mt-0.5 font-mono text-[11.5px] font-extrabold text-[#14532d]">
                    {selected.data.id}
                  </p>
                </div>

                <div className="rounded-xl bg-[#f4fbf6] p-3 text-[12px]">
                  <p className="flex items-center gap-1 text-[10.5px] font-bold text-[#526c70]">
                    <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
                    Zone Location
                  </p>
                  <p className="mt-0.5 font-extrabold text-[#0d2329]">{selected.data.location}</p>
                </div>

                <p className="rounded-xl border border-[#e0efe5] bg-white p-3 text-[12px] leading-relaxed text-[#35534a]">
                  {selected.data.description}
                </p>

                <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-3 text-[11px] font-medium text-[#0c4a6e]">
                  Clean-energy infrastructure scales with verified community milestones in your
                  EcoWorld.
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#e2efe6] bg-[#f7fcf9]/90 px-5 py-2.5 text-[10.5px] font-medium text-[#526c70]">
            Illustrative demo records mapped from verified EcoQuest activity schema.
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
