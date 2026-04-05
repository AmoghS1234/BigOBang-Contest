import { GameProvider, useGame } from './contexts/GameContext';
import SpaceBackground from './components/SpaceBackground';
import Navigation from './components/Navigation';

// A temporary component to represent the active level
const ActiveLevelDisplay = () => {
  const { currentLevel, completeChallenge, levelProgress } = useGame();
  
  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h2 className="text-4xl font-bold tracking-widest text-white mb-4">
        STAGE 0{currentLevel}: {currentLevel === 1 ? 'DIAGNOSTICS' : currentLevel === 2 ? 'CORE REBOOT' : 'DEBUGGING'}
      </h2>
      <p className="text-gray-400 mb-8 font-mono">
        System integrity: {levelProgress[currentLevel].solved} / {levelProgress[currentLevel].total} sub-routines restored.
      </p>

      {/* Temporary button to simulate passing a challenge */}
      <button 
        onClick={() => completeChallenge(currentLevel)}
        className="bg-transparent border-2 border-space-success text-space-success font-bold py-3 px-8 rounded hover:bg-space-success hover:text-black transition-all shadow-[0_0_15px_rgba(57,255,20,0.2)]"
      >
        [Simulate Solving a Problem]
      </button>
    </div>
  );
};

function App() {
  // Login placeholder logic can go here later
  const isLoggedIn = true; // Set to false when you want to build the login page

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <h1>Login Page Placeholder</h1>
      </div>
    );
  }

  return (
    <GameProvider>
      <div className="min-h-screen relative text-white">
        <SpaceBackground />
        
        <div className="relative z-10">
          <Navigation />
          <ActiveLevelDisplay />
        </div>
      </div>
    </GameProvider>
  );
}

export default App;