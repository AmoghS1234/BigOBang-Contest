import { GameProvider } from './contexts/GameContext';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import SpaceBackground from './components/SpaceBackground';
import Sidebar from './components/Sidebar';
import HomePage from './components/HomePage';
import StageView from './components/StageView';
import ProblemView from './components/ProblemView';
import ShipVisualizer from './components/ShipVisualizer';
import SpaceAnomaly from './components/SpaceAnomaly';
import ManualPage from './components/ManualPage';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import LockdownOverlay from './components/LockdownOverlay';
import SabotageDashboard from './components/SabotageDashboard';
import PreLaunchPage from './components/PreLaunchPage';
import { useGame } from './contexts/GameContext';

const Honeypot = () => (
  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 z-10 relative">
    <h1 className="text-6xl mb-4">👾</h1>
    <h1 className="text-3xl font-bold mb-2" style={{ color: '#f87171' }}>Access Denied</h1>
    <p className="text-lg" style={{ color: '#a8b0c0' }}>Nice try...</p>
    <p className="text-sm mt-4 opacity-50" style={{ color: '#6a7488' }}>Your attempt has been logged to Ground Control.</p>
  </div>
);

const ProtectedContest = () => {
    const { session, userRole, loading } = useAuth();
    const { globalPhase, isGlobalPaused, isDisqualified } = useGame();
    
    if (loading) return null;
    if (!session) return <Navigate to="/login" replace />;
    
    if (userRole === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    
    if (globalPhase === 'pre_launch') {
      return <PreLaunchPage />;
    }
    
    return (
        <div className="h-screen w-screen text-white flex overflow-hidden relative" style={{ background: 'transparent' }}>
          <SpaceBackground />
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden relative" style={{ zIndex: 1 }}>
            {globalPhase === 'sabotage' ? (
                <Routes>
                  <Route path="/*" element={<SabotageDashboard />} />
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
          <ShipVisualizer />
          <SpaceAnomaly />
          
          {userRole !== 'admin' && (isDisqualified || isGlobalPaused || ['completed', 'phase_1_complete'].includes(globalPhase)) && (
            <LockdownOverlay type={isDisqualified ? 'disqualified' : (isGlobalPaused ? 'paused' : globalPhase)} />
          )}
        </div>
    );
};

const ProtectedAdmin = () => {
    const { session, userRole, loading } = useAuth();
    if (loading) return null;
    if (!session) return <Navigate to="/login" replace />;
    
    return (
        <div className="h-screen w-screen text-white flex flex-col overflow-hidden relative" style={{ background: 'transparent' }}>
            <SpaceBackground />
            <div className="flex-1 flex flex-col overflow-hidden relative" style={{ zIndex: 1 }}>
                {userRole === 'admin' ? <AdminDashboard /> : <Honeypot />}
            </div>
        </div>
    );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <GameProvider>
          <Routes>
             <Route path="/login" element={<Login />} />
             <Route path="/admin" element={<ProtectedAdmin />} />
             <Route path="/*" element={<ProtectedContest />} />
          </Routes>
        </GameProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;