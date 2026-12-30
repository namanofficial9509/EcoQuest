import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HeroSection from './features/landing/components/HeroSection';
import HowItWorks from './features/landing/components/HowItWorks';
import CollectiveImpact from './features/landing/components/CollectiveImpact';
import ExploreOpportunities from './features/landing/components/ExploreOpportunities';
import PlatformHighlights from './features/landing/components/PlatformHighlights';
import JoinMovement from './features/landing/components/JoinMovement';
import Testimonials from './features/landing/components/Testimonials';
import Footer from './features/landing/components/Footer';
import RegisterPage from './features/auth/components/RegisterPage';
import LoginPage from './features/auth/components/LoginPage';
import ForgotPasswordPage from './features/auth/components/ForgotPasswordPage';
import DashboardLayout from './features/dashboard/components/DashboardLayout';
import HomeDashboardPage from './features/dashboard/components/HomeDashboardPage';
import ExploreOpportunitiesPage from './features/dashboard/components/ExploreOpportunitiesPage';
import MyQuestsPage from './features/dashboard/components/MyQuestsPage';
import LeaderboardPage from './features/dashboard/components/LeaderboardPage';
import RewardsPage from './features/dashboard/components/RewardsPage';
import CommunityPage from './features/community/components/CommunityPage';
import ProfilePage from './features/profile/components/ProfilePage';
import InitiateProjectPage from './features/projects/components/InitiateProjectPage';
import PlantationPlannerPage from './features/projects/components/PlantationPlannerPage';
import CleanupPlannerPage from './features/projects/components/CleanupPlannerPage';
import PlantationManagementPage from './features/projects/components/PlantationManagementPage';
import CleanupManagementPage from './features/projects/components/CleanupManagementPage';
import WateringManagementPage from './features/projects/components/WateringManagementPage';
import ProjectSetupFlowPage from './features/projects/components/ProjectSetupFlowPage';

const MyEcoWorldPage = lazy(() => import('./features/ecoworld/components/MyEcoWorldPage'));

function LandingPage() {
  return (
    <main className="min-h-screen overflow-x-clip">
      <HeroSection />
      <div className="eco-section-bg relative overflow-x-clip">
        <HowItWorks />
        <CollectiveImpact />
        <ExploreOpportunities />
        <PlatformHighlights />
        <JoinMovement />
        <Testimonials />
        <Footer />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Standalone full-width project creation & management pages (no left sidebar!) */}
        <Route path="/app/projects/new" element={<InitiateProjectPage />} />
        <Route path="/app/projects/new/plantation" element={<PlantationPlannerPage />} />
        <Route path="/app/projects/new/cleanup" element={<CleanupPlannerPage />} />
        <Route path="/app/projects/new/:type" element={<ProjectSetupFlowPage />} />
        <Route path="/app/projects/manage/plantation" element={<PlantationManagementPage />} />
        <Route path="/app/projects/manage/cleanup" element={<CleanupManagementPage />} />
        <Route path="/app/projects/manage/watering" element={<WateringManagementPage />} />

        {/* Dedicated full-viewport interactive 3D My EcoWorld */}
        <Route
          path="/app/eco-world"
          element={
            <Suspense
              fallback={
                <div className="flex h-screen w-screen items-center justify-center bg-[#dff4f2] text-[15px] font-bold text-[#0c3e24]">
                  Loading My EcoWorld 3D...
                </div>
              }
            >
              <MyEcoWorldPage />
            </Suspense>
          }
        />

        {/* Logged-in Individual Dashboard shell & routes */}
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/app/home" replace />} />
          <Route path="home" element={<HomeDashboardPage />} />
          <Route path="explore" element={<ExploreOpportunitiesPage />} />
          <Route path="quests" element={<MyQuestsPage />} />
          <Route path="community" element={<CommunityPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="rewards" element={<RewardsPage />} />
        </Route>

        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}
