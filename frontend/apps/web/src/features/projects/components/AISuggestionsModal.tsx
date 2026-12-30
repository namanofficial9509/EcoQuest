import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MapPin, Sparkles, Users, X } from 'lucide-react';
import { AI_SUGGESTIONS, type AISuggestionItem } from '../data/projectTypesData';

interface AISuggestionsModalProps {
  open: boolean;
  onClose: () => void;
  onSelectSuggestion: (suggestion: AISuggestionItem) => void;
}

const INTEREST_FILTERS = ['All', 'plantation', 'cleanup', 'recycling', 'awareness'] as const;

/** Interactive mock AI Suggestions modal recommending localized EcoQuest projects. */
export default function AISuggestionsModal({
  open,
  onClose,
  onSelectSuggestion,
}: AISuggestionsModalProps) {
  const [interest, setInterest] = useState<(typeof INTEREST_FILTERS)[number]>('All');

  const items =
    interest === 'All'
      ? AI_SUGGESTIONS
      : AI_SUGGESTIONS.filter((s) => s.typeId === interest);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#052314]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-modal-title"
            className="relative z-10 max-h-[88vh] w-full max-w-[680px] overflow-y-auto rounded-[28px] border border-white bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#22c55e] to-[#0d5e24] text-white shadow-sm">
                  <Sparkles className="h-6 w-6" />
                </span>
                <div>
                  <h2 id="ai-modal-title" className="text-[21px] font-extrabold text-[#0d2329]">
                    AI Project Suggestions
                  </h2>
                  <p className="text-[13px] text-[#4a656a]">
                    Mock recommendations tailored for <span className="font-bold">Delhi NCR</span>.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI suggestions"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f8f4] text-[#355156] hover:bg-[#e1efe7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Focus Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {INTEREST_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setInterest(f)}
                  className={`rounded-full px-3.5 py-1 text-[12px] font-bold capitalize transition-colors ${
                    interest === f
                      ? 'bg-[#0f6c30] text-white'
                      : 'border border-[#d6e7dd] bg-[#f7fbf9] text-[#284449] hover:bg-[#e8f7ee]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Suggested Project Cards */}
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#d6ebdd] bg-[#f7fcf9] p-4 transition-all hover:-translate-y-0.5 hover:border-[#86d49e] hover:shadow-md"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10.5px] font-bold capitalize text-[#14532d]">
                      {item.typeId}
                    </span>
                    <h3 className="mt-2 text-[14.5px] font-extrabold leading-snug text-[#0d2329]">
                      {item.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-[#4a656a]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#16a34a]" />
                      {item.location}
                    </p>
                    <p className="mt-2 text-[12px] leading-snug text-[#355156]">{item.reason}</p>
                  </div>

                  <div className="mt-3.5 border-t border-[#e0efe5] pt-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#14532d]">
                      <span>{item.estimatedImpact}</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {item.recommendedVolunteers}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectSuggestion(item)}
                      className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#0f6c30] text-[12.5px] font-bold text-white hover:bg-[#094e22]"
                    >
                      <span>Use This Suggestion</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
