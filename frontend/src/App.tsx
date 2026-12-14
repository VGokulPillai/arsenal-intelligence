import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ExecutiveDashboard from "./pages/ExecutiveDashboard";
import AudiencePrediction from "./pages/AudiencePrediction";
import RevenueOptimization from "./pages/RevenueOptimization";
import PlayerPerformance from "./pages/PlayerPerformance";
import HealthMonitoring from "./pages/HealthMonitoring";
import TransferIntelligence from "./pages/TransferIntelligence";
import MediaIntelligence from "./pages/MediaIntelligence";
import Simulation from "./pages/Simulation";
import FootballData from "./pages/FootballData";
import VisionScouting from "./pages/VisionScouting";
import FanGroupDashboard from "./pages/FanGroupDashboard";
import FanGroupDetail from "./pages/FanGroupDetail";
import FanOpsUpdates from "./pages/FanOpsUpdates";
import Architecture from "./pages/Architecture";
import DotNetIntegration from "./pages/DotNetIntegration";
import MatchCenter from "./pages/MatchCenter";
import Commercial from "./pages/Commercial";
import { lazy, Suspense } from "react";

/* ── CTO Demo pages (lazy-loaded) ── */
const ExecutiveCommandCentre = lazy(() => import("./pages/ExecutiveCommandCentre"));
const AskArsenal = lazy(() => import("./pages/AskArsenal"));
const SupporterHub = lazy(() => import("./pages/SupporterHub"));
const GoldenSupporter360 = lazy(() => import("./pages/GoldenSupporter360"));
const SupporterServices = lazy(() => import("./pages/SupporterServices"));
const SupporterEngagement = lazy(() => import("./pages/SupporterEngagement"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-pulse text-white/50 text-sm">Loading...</div>
    </div>
  );
}

function App() {
  return (
    <Layout>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* CTO Demo Flow */}
          <Route path="/" element={<ExecutiveCommandCentre />} />
          <Route path="/ask-arsenal" element={<AskArsenal />} />
          <Route path="/supporter-360" element={<SupporterHub />} />
          <Route path="/supporter/:goldenId" element={<GoldenSupporter360 />} />
          <Route path="/supporter-services" element={<SupporterServices />} />
          <Route path="/supporter-engagement" element={<SupporterEngagement />} />

          {/* Legacy executive dashboard */}
          <Route path="/executive-legacy" element={<ExecutiveDashboard />} />

          {/* Sporting Intelligence */}
          <Route path="/audience" element={<AudiencePrediction />} />
          <Route path="/revenue" element={<RevenueOptimization />} />
          <Route path="/commercial" element={<Commercial />} />
          <Route path="/players" element={<PlayerPerformance />} />
          <Route path="/health" element={<HealthMonitoring />} />
          <Route path="/transfers" element={<TransferIntelligence />} />
          <Route path="/media" element={<MediaIntelligence />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/football" element={<FootballData />} />
          <Route path="/match-center" element={<MatchCenter />} />
          <Route path="/vision-scouting" element={<VisionScouting />} />
          <Route path="/fan-ops" element={<FanGroupDashboard />} />
          <Route path="/fan-ops/:groupId" element={<FanGroupDetail />} />
          <Route path="/fan-ops/updates" element={<FanOpsUpdates />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/dotnet-integration" element={<DotNetIntegration />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default App;
