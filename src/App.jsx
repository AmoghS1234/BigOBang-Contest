import { GameProvider } from './contexts/GameContext';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SpaceBackground from './components/SpaceBackground';
import Sidebar from './components/Sidebar';
import HomePage from './components/HomePage';
import StageView from './components/StageView';
import ProblemView from './components/ProblemView';
import ShipVisualizer from './components/ShipVisualizer';
import SpaceAnomaly from './components/SpaceAnomaly';
import ManualPage from './components/ManualPage';
import AdminDashboard from './components/AdminDashboard';

const Honeypot = () => (
  <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
    <h1 className="text-6xl mb-4">👾</h1>
    <h1 className="text-3xl font-bold mb-2" style={{ color: '#f87171' }}>Access Denied</h1>
    <p className="text-lg" style={{ color: '#a8b0c0' }}>Ha! Good try...</p>
    <p className="text-sm mt-4 opacity-50" style={{ color: '#6a7488' }}>Your attempt has been logged.</p>
  </div>
);

function AppLayout() {
  return (
    <div className="h-screen w-screen text-white flex overflow-hidden relative" style={{ background: 'transparent' }}>
      <SpaceBackground />
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative" style={{ zIndex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/manual" element={<ManualPage />} />
          <Route path="/admin" element={<Honeypot />} />
          <Route path="/iamgod" element={<AdminDashboard />} />
          <Route path="/stage/:stageId" element={<StageView />} />
          <Route path="/stage/:stageId/problem/:problemId" element={<ProblemView />} />
        </Routes>
      </div>
      <ShipVisualizer />
      <SpaceAnomaly />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <GameProvider>
        <AppLayout />
      </GameProvider>
    </BrowserRouter>
  );
}

export default App;