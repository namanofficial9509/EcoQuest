import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, Sparkles } from 'lucide-react';
import {
  PROJECT_TYPES,
  type AISuggestionItem,
  type ProjectTypeOption,
} from '../data/projectTypesData';
import ProjectTopHeader from './ProjectTopHeader';
import ProjectTypeGrid from './ProjectTypeGrid';
import AISuggestionBanner from './AISuggestionBanner';
import AISuggestionsModal from './AISuggestionsModal';

/**
 * Full-width standalone Initiate a New Project page (/app/projects/new).
 * Completely hides the left dashboard sidebar and occupies the entire browser viewport.
 */
export default function InitiateProjectPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [aiModalOpen, setAiModalOpen] = useState(false);

  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PROJECT_TYPES;
    return PROJECT_TYPES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.features.some((f) => f.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleSelectProject = (project: ProjectTypeOption) => {
    navigate(`/app/projects/new/${project.id}`, {
      state: { selectedType: project.id },
    });
  };

  const handleSelectAISuggestion = (suggestion: AISuggestionItem) => {
    setAiModalOpen(false);
    navigate(`/app/projects/new/${suggestion.typeId}`, {
      state: {
        selectedType: suggestion.typeId,
        aiPreset: suggestion,
      },
    });
  };

  return (
    <div className="eco-section-bg flex min-h-screen w-full flex-col">
      {/* Compact Full-Width Top Header (no sidebar!) */}
      <ProjectTopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Full-Width Environmental Landscape Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#d6ebdd] bg-[#e6f7ee]">
        <img
          src="/images/green-movement-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(245, 252, 248, 0.96) 0%, rgba(235, 249, 241, 0.86) 44%, rgba(212, 240, 224, 0.25) 74%, rgba(210, 240, 224, 0.05) 100%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-10 lg:py-8">
          <h1 className="flex flex-wrap items-center gap-2.5 text-[30px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[38px]">
            <span>Initiate a New Project</span>
            <Leaf className="h-7 w-7 fill-[#22c55e] text-[#15803d] sm:h-8 sm:w-8" />
          </h1>
          <p className="mt-1.5 max-w-[640px] text-[14.5px] font-medium text-[#214537] sm:text-[16px]">
            Choose a project type and launch your environmental initiative to create real impact.
          </p>
        </div>
      </section>

      {/* Main Full-Width Content Container */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-7">
        {/* Section Header */}
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 fill-[#4ade80] text-[#15803d]" />
          <h2 className="text-[21px] font-extrabold tracking-tight text-[#0c1f24]">
            Select Project Type
          </h2>
        </div>

        {/* 2-Column Large Visually Rich Cards */}
        {visibleProjects.length === 0 ? (
          <div className="rounded-3xl border border-[#dcebe2] bg-white p-10 text-center shadow-eco-card">
            <p className="text-[15px] font-bold text-[#0d2329]">
              No project types matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 rounded-full bg-[#0f6c30] px-5 py-2 text-[13px] font-bold text-white"
            >
              Show All Project Types
            </button>
          </div>
        ) : (
          <ProjectTypeGrid projects={visibleProjects} onSelect={handleSelectProject} />
        )}

        {/* Full-Width Pale-Green AI Suggestions Banner */}
        <AISuggestionBanner onOpen={() => setAiModalOpen(true)} />
      </main>

      <AISuggestionsModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onSelectSuggestion={handleSelectAISuggestion}
      />
    </div>
  );
}
