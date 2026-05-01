import { GameProvider } from './contexts/GameContext';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import SpaceBackground from './components/SpaceBackground';
import Sidebar from './components/Sidebar';
import HomePage from './components/HomePage';
import StageView from './components/StageView';
import ProblemView from './components/ProblemView';
import ManualPage from './components/ManualPage';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import TeamDetailPanel from './components/TeamDetailPanel';
import HintBroadcastPanel from './components/HintBroadcastPanel';
import Login from './components/Login';
import LockdownOverlay from './components/LockdownOverlay';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineIndicator from './components/OfflineIndicator';
import ProjectorPage from './components/ProjectorPage';
import LeaderboardPage from './components/LeaderboardPage';
import AccountWidget from './components/AccountWidget';
import { useGame } from './contexts/GameContext';


const ProtectedContest = () => {
    const { session, userProfile, userRole, loading } = useAuth();
    const { globalPhase, isGlobalPaused, isDisqualified } = useGame();

    if (loading) return null;
    if (!session || !userProfile) return <Navigate to="/login" replace />;
    if (userRole === 'admin') return <Navigate to="/aezakmi" replace />;
    if (!userProfile.team_id) return <Navigate to="/login" replace />;

    // If leaderboard phase, show leaderboard page
    if (globalPhase === 'leaderboard') {
      return <LeaderboardPage />;
    }

    const isPreLaunch = globalPhase === 'pre_launch';

    return (
        <div className="h-screen w-screen text-white flex overflow-hidden relative" style={{ background: 'transparent' }}>
          <SpaceBackground />
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden relative" style={{ zIndex: 1 }}>
            {globalPhase === 'lockdown' ? (
              <Routes>
                <Route path="/*" element={<LockdownOverlay />} />
              </Routes>
            ) : isPreLaunch ? (
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/manual" element={<ManualPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            ) : (
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/manual" element={<ManualPage />} />
                  <Route path="/stage/:stageId" element={<StageView />} />
                  <Route path="/stage/:stageId/problem/:problemId" element={<ProblemView />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            )}
           </div>

          {userRole !== 'admin' && (isDisqualified || isGlobalPaused || globalPhase === 'completed') && (
            <LockdownOverlay type={isDisqualified ? 'disqualified' : (isGlobalPaused ? 'paused' : globalPhase)} />
          )}

          <AccountWidget />
        </div>
    );
};

const ProtectedAdmin = () => {
    const { userRole, loading } = useAuth();
    if (loading) return null;
    if (userRole !== 'admin') return <AdminLogin />;

    return (
        <div className="h-screen w-screen text-white flex flex-col overflow-hidden relative" style={{ background: 'transparent' }}>
            <SpaceBackground />
            <div className="flex-1 flex flex-col overflow-hidden relative" style={{ zIndex: 1 }}>
                <Routes>
                    <Route path="/" element={<AdminDashboard />} />
                    <Route path="/team/:teamId" element={<TeamDetailPanel />} />
                    <Route path="/hints" element={<HintBroadcastPanel />} />
                    <Route path="*" element={<Navigate to="/aezakmi" replace />} />
                </Routes>
            </div>
        </div>
    );
};

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <AuthProvider>
            <GameProvider>
              <Routes>
                 <Route path="/login" element={<Login />} />
                 <Route path="/projector" element={<ProjectorPage />} />
                 <Route path="/leaderboard" element={<LeaderboardPage />} />
                 <Route path="/aezakmi/*" element={<ProtectedAdmin />} />
                 <Route path="/*" element={<ProtectedContest />} />
              </Routes>
              <ToastContainer />
              <OfflineIndicator />
            </GameProvider>
          </AuthProvider>
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;