import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import './JoinRoom.css';

export default function JoinRoom() {
  const { joinRoom, setScreen, setRoom, setPlayerId, showToast } = useGame();

  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = () => {
    if (!roomCode.trim() || roomCode.trim().length !== 6) {
      showToast('Please enter a valid 6-digit room code');
      return;
    }
    if (!nickname.trim()) {
      showToast('Please enter your nickname');
      return;
    }

    setLoading(true);
    joinRoom(
      {
        roomCode: roomCode.trim(),
        nickname: nickname.trim(),
      },
      (response) => {
        setLoading(false);
        if (response.error) {
          showToast(response.error);
          return;
        }
        setPlayerId(response.playerId);
        setRoom(response.roomCode, response.roomState);
        setScreen('lobby');
      }
    );
  };

  const handleCodeChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setRoomCode(val);
  };

  return (
    <div className="page">
      <div className="page-content">
        <motion.button
          className="btn btn-ghost back-btn"
          onClick={() => setScreen('home')}
          whileTap={{ scale: 0.95 }}
        >
          ← Back
        </motion.button>

        <motion.div
          className="join-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="join-title">Join Room</h1>
          <p className="join-subtitle">Enter the room code to join the game</p>
        </motion.div>

        <div className="join-form">
          <motion.div
            className="form-group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label className="label">Room Code</label>
            <input
              className="input input-lg room-code-input"
              type="text"
              inputMode="numeric"
              placeholder="000000"
              value={roomCode}
              onChange={handleCodeChange}
              maxLength={6}
              id="input-room-code"
            />
          </motion.div>

          <motion.div
            className="form-group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="label">Your Nickname</label>
            <input
              className="input"
              type="text"
              placeholder="Enter your name..."
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              id="input-player-nickname"
            />
          </motion.div>

          <motion.button
            className="btn btn-primary btn-xl join-btn"
            onClick={handleJoin}
            disabled={loading || !roomCode.trim() || !nickname.trim()}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            id="btn-join-game"
          >
            {loading ? 'Joining...' : '🎯 Join Game'}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
