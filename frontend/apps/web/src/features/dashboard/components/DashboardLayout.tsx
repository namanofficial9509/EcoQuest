import { useCallback, useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import DashboardSidebar from './DashboardSidebar';
import DashboardTopBar from './DashboardTopBar';
import { CURRENT_USER } from '../data/dashboardData';

export interface DashboardOutletContext {
  ecoPoints: number;
  addEcoPoints: (delta: number) => void;
  showToast: (message: string) => void;
}

/**
 * Reusable logged-in shell shared by:
 * /app/home, /app/explore, /app/quests, /app/leaderboard, /app/rewards
 */
export default function DashboardLayout() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ecoPoints, setEcoPoints] = useState(CURRENT_USER.ecoPoints);
  const [toast, setToast] = useState<string | null>(null);

  const addEcoPoints = useCallback((delta: number) => {
    setEcoPoints((p) => p + delta);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div className="flex min-h-screen bg-[#f2f8f4] text-[#0d2329]">
      <DashboardSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onCreateProject={() => {
          setMobileOpen(false);
          navigate('/app/projects/new');
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopBar
          ecoPoints={ecoPoints}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onSearchSelect={(title) => showToast(`Opened "${title}" preview.`)}
        />

        <main className="flex-1 overflow-x-clip px-4 py-5 sm:px-6 lg:px-7 lg:py-6">
          <div className="mx-auto max-w-[1260px]">
            <Outlet context={{ ecoPoints, addEcoPoints, showToast } satisfies DashboardOutletContext} />
          </div>
        </main>
      </div>

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-[360px] items-center gap-2.5 rounded-2xl border border-[#86efac] bg-[#073c26] px-4 py-3 text-[13px] font-medium text-white shadow-[0_18px_36px_-12px_rgba(7,60,38,0.45)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7ef053]" />
          <span className="flex-1 leading-snug">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-white/70 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
