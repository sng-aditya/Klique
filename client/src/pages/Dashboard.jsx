import { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import './Dashboard.css';

const PODIUM_EMOJIS = ['🏆', '🥈', '🥉'];

export default function Dashboard() {
  const { finalResults, roomState, isHost, playAgain, resetGame, setScreen } = useGame();

  // Victory confetti
  useEffect(() => {
    if (!finalResults) return;

    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    // Delay slightly for page transition
    setTimeout(frame, 500);
  }, [finalResults]);

  if (!finalResults) return null;

  const { leaderboard, awards } = finalResults;
  const winner = leaderboard[0];

  const handleNewRoom = () => {
    resetGame();
    setScreen('home');
  };

  return (
    <div className="page dashboard-page">
      <div className="page-content page-content-wide">
        {/* Winner Banner */}
        <motion.div
          className="winner-banner"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <div className="winner-trophy">🏆</div>
          <h1 className="winner-title">{winner.teamName}</h1>
          <p className="winner-subtitle">wins with the strongest brain sync!</p>
          <div className="winner-stats">
            <div className="winner-stat">
              <span className="winner-stat-value">{winner.score}</span>
              <span className="winner-stat-label">Points</span>
            </div>
            <div className="winner-stat-divider" />
            <div className="winner-stat">
              <span className="winner-stat-value">{winner.syncPercentage}%</span>
              <span className="winner-stat-label">Brain Sync</span>
            </div>
          </div>
        </motion.div>

        {/* Leaderboard */}
        <motion.div
          className="dashboard-leaderboard"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="section-title">🏅 Final Ranking</h2>
          <div className="leaderboard-list">
            {leaderboard.map((team, index) => (
              <motion.div
                key={team.teamId}
                className={`leaderboard-item ${index === 0 ? 'lb-first' : ''}`}
                style={{ '--team-color': team.teamColor }}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
              >
                <div className="lb-rank">
                  {index < 3 ? (
                    <span className="lb-rank-emoji">{PODIUM_EMOJIS[index]}</span>
                  ) : (
                    <span className="lb-rank-number">{index + 1}</span>
                  )}
                </div>
                <div className="lb-team-info">
                  <div className="lb-color-dot" style={{ background: team.teamColor }} />
                  <div>
                    <h3 className="lb-team-name">{team.teamName}</h3>
                    <span className="lb-team-players">{team.playerCount} player{team.playerCount !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                <div className="lb-scores">
                  <span className="lb-score">{team.score}</span>
                  <span className="lb-sync">{team.syncPercentage}% sync</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Awards */}
        <motion.div
          className="dashboard-awards"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="section-title">🎖️ Player Awards</h2>
          <div className="awards-grid">
            {Object.values(awards).filter(Boolean).map((award, index) => (
              <motion.div
                key={award.title}
                className="award-card"
                initial={{ opacity: 0, y: 20, rotateY: -15 }}
                animate={{ opacity: 1, y: 0, rotateY: 0 }}
                transition={{ delay: 0.8 + index * 0.15 }}
                whileHover={{ scale: 1.03, y: -4 }}
              >
                <div className="award-emoji">{award.emoji}</div>
                <h3 className="award-title">{award.title}</h3>
                <p className="award-player">{award.player}</p>
                <p className="award-stat">{award.stat}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          className="dashboard-actions"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          {isHost && (
            <button
              className="btn btn-primary btn-xl"
              onClick={playAgain}
              id="btn-play-again"
            >
              🔄 Play Again
            </button>
          )}
          <button
            className="btn btn-secondary btn-lg"
            onClick={handleNewRoom}
            id="btn-new-room"
          >
            🏠 New Room
          </button>
        </motion.div>
      </div>
    </div>
  );
}
