import { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import './Reveal.css';

export default function Reveal() {
  const { roundResult, roomState, isHost, nextRound } = useGame();

  // Fire confetti for perfect syncs
  useEffect(() => {
    if (!roundResult) return;

    const hasPerfectSync = Object.values(roundResult.teamResults).some(tr => tr.isPerfectSync);
    if (hasPerfectSync) {
      setTimeout(() => {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b'],
        });
      }, 800);
    }
  }, [roundResult]);

  if (!roundResult) return null;

  // Sort teams by round score for display
  const sortedTeams = Object.values(roundResult.teamResults)
    .sort((a, b) => b.roundScore - a.roundScore);

  // Get leaderboard sorted by total score
  const leaderboard = Object.values(roomState.teams)
    .sort((a, b) => b.score - a.score);

  return (
    <div className="page">
      <div className="page-content page-content-wide">
        {/* Round Header */}
        <motion.div
          className="reveal-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="reveal-round-badge">Round {roundResult.round}</span>
          <h2 className="reveal-question">{roundResult.question.question}</h2>
        </motion.div>

        {/* Team Results */}
        <div className="reveal-teams">
          {sortedTeams.map((teamResult, index) => (
            <motion.div
              key={teamResult.teamId}
              className={`reveal-team-card ${teamResult.isPerfectSync ? 'perfect-sync' : ''}`}
              style={{ '--team-color': teamResult.teamColor }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
            >
              {/* Team Header */}
              <div className="reveal-team-header">
                <div className="reveal-team-info">
                  <div className="team-color-dot" style={{ background: teamResult.teamColor }} />
                  <h3 className="reveal-team-name">{teamResult.teamName}</h3>
                </div>
                <div className="reveal-score-pill">
                  +{teamResult.roundScore}
                </div>
              </div>

              {/* Sync Indicator */}
              <div className="reveal-sync">
                {teamResult.isPerfectSync ? (
                  <motion.div
                    className="sync-perfect"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15, delay: index * 0.15 + 0.3 }}
                  >
                    🔥 Perfect Sync!
                  </motion.div>
                ) : (
                  <div className="sync-count">
                    {teamResult.matchedPlayers}/{teamResult.totalPlayers} Same Brain
                  </div>
                )}
              </div>

              {/* Player Answers */}
              <div className="reveal-answers">
                {teamResult.playerAnswers.map((pa, i) => {
                  const isMatched = pa.answerText === teamResult.matchedAnswer;
                  return (
                    <motion.div
                      key={pa.playerId}
                      className={`reveal-answer ${isMatched ? 'answer-matched' : 'answer-different'}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.15 + 0.2 + i * 0.1 }}
                    >
                      <div className="reveal-answer-player">
                        <div
                          className="player-avatar-sm"
                          style={{ borderColor: teamResult.teamColor }}
                        >
                          {pa.nickname.charAt(0).toUpperCase()}
                        </div>
                        <span className="reveal-player-name">{pa.nickname}</span>
                      </div>
                      <div className={`reveal-answer-text ${isMatched ? 'text-matched' : 'text-different'}`}>
                        {pa.answerText}
                        {isMatched && <span className="match-icon">✓</span>}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Running Scores */}
        <motion.div
          className="reveal-leaderboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="reveal-lb-title">Standings</h3>
          <div className="reveal-lb-bars">
            {leaderboard.map((team, index) => {
              const maxScore = leaderboard[0]?.score || 1;
              const pct = (team.score / maxScore) * 100;
              return (
                <div key={team.id} className="reveal-lb-row">
                  <span className="reveal-lb-rank">{index + 1}</span>
                  <div className="reveal-lb-bar-container">
                    <motion.div
                      className="reveal-lb-bar"
                      style={{ background: team.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, 5)}%` }}
                      transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                    />
                    <span className="reveal-lb-team-name">{team.name}</span>
                  </div>
                  <span className="reveal-lb-score">{team.score}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Next Round Button */}
        {isHost && (
          <motion.div
            className="reveal-actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <button
              className="btn btn-primary btn-xl reveal-next-btn"
              onClick={nextRound}
              id="btn-next-round"
            >
              {roomState.currentRound + 1 >= roomState.totalRounds
                ? '🏆 See Final Results'
                : '➡️ Next Round'}
            </button>
          </motion.div>
        )}

        {!isHost && (
          <motion.p
            className="reveal-waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            Waiting for host to continue...
          </motion.p>
        )}
      </div>
    </div>
  );
}
