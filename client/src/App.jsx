import { SocketProvider } from './context/SocketContext';
import { GameProvider, useGame } from './context/GameContext';
import { ThemeProvider } from './context/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import { AnimatePresence, motion } from 'framer-motion';
import Home from './pages/Home';
import CreateRoom from './pages/CreateRoom';
import JoinRoom from './pages/JoinRoom';
import Lobby from './pages/Lobby';
import Question from './pages/Question';
import Reveal from './pages/Reveal';
import Dashboard from './pages/Dashboard';
import './styles/global.css';

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -20, scale: 0.98 },
};

const pageTransition = {
  type: 'tween',
  ease: [0.33, 1, 0.68, 1],
  duration: 0.35,
};

function GameScreens() {
  const { screen, toast } = useGame();

  const screens = {
    home: <Home />,
    create: <CreateRoom />,
    join: <JoinRoom />,
    lobby: <Lobby />,
    question: <Question />,
    reveal: <Reveal />,
    dashboard: <Dashboard />,
  };

  return (
    <>
      <ThemeToggle />
      
      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        >
          {screens[screen] || <Home />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SocketProvider>
        <GameProvider>
          <GameScreens />
        </GameProvider>
      </SocketProvider>
    </ThemeProvider>
  );
}
