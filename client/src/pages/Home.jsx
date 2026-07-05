import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { useSocket } from '../context/SocketContext';
import './Home.css';

export default function Home() {
  const { setScreen } = useGame();
  const { isConnected } = useSocket();

  return (
    <div className="page home-page">
      <div className="page-content">
        {/* Floating orbs */}
        <div className="home-orbs">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="home-hero">
          <motion.div
            className="home-logo-container"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          >
            <img src="/logo.png" alt="Klique Logo" className="home-logo-img" />
          </motion.div>

          <motion.h1
            className="home-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <span className="text-gradient">Klique</span>
          </motion.h1>

          <motion.p
            className="home-tagline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Think alike. Score together.
          </motion.p>

          <motion.p
            className="home-subtitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            The team synergy party game that reveals who's truly on the same wavelength
          </motion.p>
        </div>

        <motion.div
          className="home-actions"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
        >
          <button
            className="btn btn-primary btn-xl home-btn-create"
            onClick={() => setScreen('create')}
            disabled={!isConnected}
            id="btn-create-room"
          >
            <span className="btn-icon">🎮</span>
            Create Room
          </button>

          <button
            className="btn btn-secondary btn-xl home-btn-join"
            onClick={() => setScreen('join')}
            disabled={!isConnected}
            id="btn-join-room"
          >
            <span className="btn-icon">🔗</span>
            Join Room
          </button>
        </motion.div>

        <motion.div
          className="home-features"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <div className="feature-pill">
            <span>👥</span> 2-6 Teams
          </div>
          <div className="feature-pill">
            <span>⚡</span> Real-time
          </div>
          <div className="feature-pill">
            <span>🏆</span> Awards
          </div>
        </motion.div>

        {!isConnected && (
          <motion.div
            className="home-connecting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="connecting-dot" />
            Connecting to server...
          </motion.div>
        )}
      </div>
    </div>
  );
}
