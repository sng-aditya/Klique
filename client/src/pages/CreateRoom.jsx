import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import './CreateRoom.css';

const QUESTION_COUNTS = [5, 10, 15, 20];
const CATEGORIES = ['Random', 'Friends', 'Office', 'Deep', 'Funny', 'Life Choices'];

export default function CreateRoom() {
  const { createRoom, setScreen, setRoom, setPlayerId, showToast } = useGame();

  const [nickname, setNickname] = useState('');
  const [numTeams, setNumTeams] = useState(2);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [category, setCategory] = useState('Random');
  const [loading, setLoading] = useState(false);

  const handleCreate = () => {
    if (!nickname.trim()) {
      showToast('Please enter your nickname');
      return;
    }

    setLoading(true);
    createRoom(
      {
        nickname: nickname.trim(),
        numTeams,
        totalQuestions,
        category,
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
          className="create-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="create-title">Create Room</h1>
          <p className="create-subtitle">Set up your game and invite friends</p>
        </motion.div>

        <div className="create-form">
          {/* Nickname */}
          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label className="label">Your Nickname</label>
            <input
              className="input"
              type="text"
              placeholder="Enter your name..."
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              id="input-host-nickname"
            />
          </motion.div>

          {/* Number of Teams */}
          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="label">Number of Teams</label>
            <div className="chip-group">
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  className={`chip ${numTeams === n ? 'chip-active' : ''}`}
                  onClick={() => setNumTeams(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Number of Questions */}
          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className="label">Questions</label>
            <div className="chip-group">
              {QUESTION_COUNTS.map((n) => (
                <button
                  key={n}
                  className={`chip ${totalQuestions === n ? 'chip-active' : ''}`}
                  onClick={() => setTotalQuestions(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Category */}
          <motion.div
            className="form-group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label className="label">Category</label>
            <div className="category-grid">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`category-card ${category === cat ? 'category-active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  <span className="category-emoji">
                    {cat === 'Random' ? '🎲' : cat === 'Friends' ? '👫' : cat === 'Office' ? '💼' : cat === 'Deep' ? '🌊' : cat === 'Funny' ? '😂' : '🧭'}
                  </span>
                  <span className="category-name">{cat}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Create Button */}
          <motion.button
            className="btn btn-primary btn-xl create-btn"
            onClick={handleCreate}
            disabled={loading || !nickname.trim()}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            id="btn-create-game"
          >
            {loading ? 'Creating...' : '🚀 Create Game'}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
