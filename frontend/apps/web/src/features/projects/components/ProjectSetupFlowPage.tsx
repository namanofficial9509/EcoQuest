import { type FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import {
  PROJECT_TYPES,
  type AISuggestionItem,
  type ProjectTypeId,
} from '../data/projectTypesData';
import ProjectTopHeader from './ProjectTopHeader';

/**
 * Full-width project creation step preserving the selected project type
 * (and optional AI suggestion preset) from /app/projects/new.
 */
export default function ProjectSetupFlowPage() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as { aiPreset?: AISuggestionItem } | null) ?? null;

  const projectType =
    PROJECT_TYPES.find((p) => p.id === (type as ProjectTypeId)) ?? PROJECT_TYPES[0];

  const [title, setTitle] = useState(state?.aiPreset?.title ?? '');
  const [siteLocation, setSiteLocation] = useState(state?.aiPreset?.location ?? 'Delhi NCR');
  const [date, setDate] = useState('2027-01-10');
  const [volunteers, setVolunteers] = useState('20');
  const [description, setDescription] = useState(state?.aiPreset?.reason ?? '');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Please enter a project title (at least 3 characters).');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="eco-section-bg flex min-h-screen w-full flex-col">
      <ProjectTopHeader onBack={() => navigate('/app/projects/new')} />

      <main className="mx-auto w-full max-w-[900px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <Link
          to="/app/projects/new"
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#14532d] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Change Project Type</span>
        </Link>

        <div className="mt-4 overflow-hidden rounded-[28px] border border-[#cdebd5] bg-white p-6 shadow-eco-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5f0ea] pb-5">
            <div>
              <span className="inline-block rounded-full bg-[#dcfce7] px-3 py-0.5 text-[11.5px] font-bold text-[#14532d]">
                Selected: {projectType.title}
              </span>
              <h1 className="mt-2 text-[26px] font-extrabold text-[#0c1f24] sm:text-[30px]">
                {projectType.ctaLabel}
              </h1>
              <p className="mt-1 text-[14px] text-[#4a656a]">{projectType.description}</p>
            </div>
          </div>

          {submitted ? (
            <div className="mt-6 rounded-2xl border border-[#86efac] bg-[#ecfdf3] p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#16a34a]" />
              <h2 className="mt-3 text-[20px] font-extrabold text-[#14532d]">
                Project Draft Ready!
              </h2>
              <p className="mt-1 text-[14px] text-[#166534]">
                &ldquo;{title}&rdquo; ({projectType.title}) at {siteLocation} has been saved in
                this frontend-only demo preview.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/app/home')}
                  className="rounded-full bg-[#0f6c30] px-6 py-2.5 text-[13.5px] font-bold text-white hover:bg-[#094e22]"
                >
                  Back to Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/app/projects/new')}
                  className="rounded-full border border-[#15803d] bg-white px-6 py-2.5 text-[13.5px] font-bold text-[#0c4a24] hover:bg-[#effaf2]"
                >
                  Start Another Project
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="proj-title" className="mb-1.5 block text-[13px] font-bold text-[#0d2329]">
                  Project Title <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  id="proj-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={`e.g. ${projectType.title} at Green Park`}
                  className="h-11 w-full rounded-xl border border-[#d3e2da] px-4 text-[13.5px] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                />
                {error && <p className="mt-1 text-[12px] font-medium text-[#dc2626]">{error}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="proj-loc" className="mb-1.5 block text-[13px] font-bold text-[#0d2329]">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16a34a]" />
                    <input
                      id="proj-loc"
                      type="text"
                      value={siteLocation}
                      onChange={(e) => setSiteLocation(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#d3e2da] pl-9 pr-3 text-[13.5px] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="proj-date" className="mb-1.5 block text-[13px] font-bold text-[#0d2329]">
                    Start Date
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526c70]" />
                    <input
                      id="proj-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#d3e2da] pl-9 pr-3 text-[13.5px] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="proj-vol" className="mb-1.5 block text-[13px] font-bold text-[#0d2329]">
                    Volunteer Goal
                  </label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526c70]" />
                    <input
                      id="proj-vol"
                      type="number"
                      min={1}
                      value={volunteers}
                      onChange={(e) => setVolunteers(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#d3e2da] pl-9 pr-3 text-[13.5px] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="proj-desc" className="mb-1.5 block text-[13px] font-bold text-[#0d2329]">
                  Brief Description
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your environmental goal, meeting point, and supplies needed..."
                  className="w-full rounded-xl border border-[#d3e2da] p-3.5 text-[13.5px] focus:border-[#1c8a3d] focus:outline-none focus:ring-2 focus:ring-[#2da426]/20"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/app/projects/new')}
                  className="h-11 rounded-full border border-[#d6e4dc] bg-white px-6 text-[13.5px] font-bold text-[#355156] hover:bg-[#f4fbf6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-[#137a32] to-[#084c20] px-7 text-[14px] font-bold text-white shadow-eco-btn hover:brightness-105"
                >
                  <span>Save Project Draft</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
