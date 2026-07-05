import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import './Lobby.css';

export default function Lobby() {
  const {
    roomCode, roomState, isHost, myPlayer,
    joinTeam, renameTeam, startGame, showToast, setScreen, resetGame,
  } = useGame();

  const [editingTeam, setEditingTeam] = useState(null);
  const [teamNameInput, setTeamNameInput] = useState('');
  const [starting, setStarting] = useState(false);

  if (!roomState) return null;

  const teams = roomState.teams;
  const allTeamsHavePlayers = Object.values(teams).every(t => t.players.length >= 2);
  const playerHasTeam = myPlayer?.teamId;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(roomCode);
    showToast('Room code copied! 📋');
  };

  const handleStartGame = () => {
    if (!allTeamsHavePlayers) {
      showToast('Every team needs at least 2 players');
      return;
    }
    setStarting(true);
    startGame((response) => {
      if (response?.error) {
        showToast(response.error);
        setStarting(false);
      }
    });
  };

  const handleRenameSubmit = (teamId) => {
    if (teamNameInput.trim()) {
      renameTeam(teamId, teamNameInput.trim());
    }
    setEditingTeam(null);
    setTeamNameInput('');
  };

  const handleLeave = () => {
    resetGame();
    setScreen('home');
  };

  return (
    <div className="page">
      <div className="page-content page-content-wide">
        {/* Header */}
        <motion.div
          className="lobby-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="lobby-header-top">
            <button className="btn btn-ghost" onClick={handleLeave}>← Leave</button>
            <div className="lobby-room-info">
              <span className="lobby-room-label">Room</span>
              <button className="lobby-room-code" onClick={handleCopyCode} title="Copy room code">
                {roomCode}
                <span className="copy-icon">📋</span>
              </button>
            </div>
          </div>
          <h1 className="lobby-title">Waiting Room</h1>
          <p className="lobby-players-count">
            {roomState.players.length} player{roomState.players.length !== 1 ? 's' : ''} joined
          </p>
          <div className="lobby-config-badges">
            <span className="badge badge-primary">{roomState.config.totalQuestions} Questions</span>
            <span className="badge badge-primary">{roomState.config.category}</span>
            <span className="badge">{roomState.config.numTeams} Teams</span>
          </div>
        </motion.div>

        {/* Team Grid */}
        <div className="teams-grid">
          <AnimatePresence>
            {Object.entries(teams).map(([teamId, team], index) => {
              const isMyTeam = myPlayer?.teamId === teamId;
              return (
                <motion.div
                  key={teamId}
                  className={`team-card ${isMyTeam ? 'team-card-mine' : ''}`}
                  style={{ '--team-color': team.color }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  layout
                >
                  {/* Team Header */}
                  <div className="team-card-header">
                    <div className="team-color-dot" style={{ background: team.color }} />
                    {editingTeam === teamId ? (
                      <form
                        className="team-rename-form"
                        onSubmit={(e) => { e.preventDefault(); handleRenameSubmit(teamId); }}
                      >
                        <input
                          className="input team-rename-input"
                          value={teamNameInput}
                          onChange={(e) => setTeamNameInput(e.target.value)}
                          maxLength={30}
                          autoFocus
                          onBlur={() => handleRenameSubmit(teamId)}
                        />
                      </form>
                    ) : (
                      <div className="team-name-row">
                        <h3 className="team-name">{team.name}</h3>
                        {isHost && (
                          <button
                            className="team-edit-btn"
                            onClick={() => {
                              setEditingTeam(teamId);
                              setTeamNameInput(team.name);
                            }}
                          >
                            ✏️
                          </button>
                        )}
                      </div>
                    )}
                    <span className="team-player-count">{team.players.length} player{team.players.length !== 1 ? 's' : ''}</span>
                  </div>

                  {/* Players */}
                  <div className="team-players">
                    <AnimatePresence>
                      {team.players.map((player) => (
                        <motion.div
                          key={player.id}
                          className="team-player"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          layout
                        >
                          <div
                            className="player-avatar"
                            style={{ borderColor: team.color }}
                          >
                            {player.nickname.charAt(0).toUpperCase()}
                          </div>
                          <span className="player-name">
                            {player.nickname}
                            {player.id === roomState.players.find(p => p.id === roomState.players[0]?.id)?.id && roomState.hostSocketId ? '' : ''}
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {team.players.length === 0 && (
                      <p className="team-empty">Waiting for players...</p>
                    )}
                  </div>

                  {/* Join Button */}
                  {!isMyTeam && (
                    <button
                      className="btn btn-secondary team-join-btn"
                      onClick={() => joinTeam(teamId)}
                      style={{ borderColor: team.color, color: team.color }}
                    >
                      Join {team.name}
                    </button>
                  )}
                  {isMyTeam && (
                    <div className="team-joined-badge" style={{ color: team.color }}>
                      ✓ Your Team
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Start Button (Host Only) */}
        {isHost && (
          <motion.div
            className="lobby-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {!playerHasTeam && (
              <p className="lobby-hint">👆 Pick a team first!</p>
            )}
            <button
              className="btn btn-primary btn-xl lobby-start-btn"
              onClick={handleStartGame}
              disabled={!allTeamsHavePlayers || !playerHasTeam || starting}
              id="btn-start-game"
            >
              {starting ? 'Starting...' : '🚀 Start Game'}
            </button>
            {!allTeamsHavePlayers && (
              <p className="lobby-hint">Every team needs at least 2 players</p>
            )}
          </motion.div>
        )}

        {!isHost && (
          <motion.div
            className="lobby-actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {!playerHasTeam && (
              <p className="lobby-hint">👆 Pick a team to join!</p>
            )}
            {playerHasTeam && (
              <p className="lobby-waiting">Waiting for host to start the game...</p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
