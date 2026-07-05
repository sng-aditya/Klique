import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import './Question.css';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const OPTION_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308'];
const TIMER_SECONDS = 30;

export default function Question() {
  const { currentQuestion, answerStatus, selectedAnswer, submitAnswer, roomState, playerId } = useGame();
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [locked, setLocked] = useState(false);

  // Reset timer when question changes
  useEffect(() => {
    setTimeLeft(TIMER_SECONDS);
    setLocked(false);
  }, [currentQuestion?.id]);

  // Countdown timer
  useEffect(() => {
    if (locked || !currentQuestion) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // Auto-submit if not answered
          if (selectedAnswer === null) {
            submitAnswer(0); // Default to first option
            setLocked(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentQuestion?.id, locked, selectedAnswer, submitAnswer]);

  if (!currentQuestion) return null;

  const handleSelect = (index) => {
    if (locked || selectedAnswer !== null) return;
    submitAnswer(index);
    setLocked(true);
  };

  const answeredCount = Object.values(answerStatus).filter(Boolean).length;
  const totalCount = Object.values(answerStatus).length;
  const progress = (currentQuestion.round / currentQuestion.totalRounds) * 100;

  // Get teammates' answer status
  const myTeamId = roomState?.players?.find(p => p.id === playerId)?.teamId;
  const teammates = myTeamId
    ? roomState.teams[myTeamId]?.players || []
    : [];

  return (
    <div className="page question-page">
      <div className="page-content">
        {/* Top Bar */}
        <div className="question-top-bar">
          <div className="round-info">
            <span className="round-number">Round {currentQuestion.round}</span>
            <span className="round-total">of {currentQuestion.totalRounds}</span>
          </div>

          {/* Timer */}
          <div className={`timer ${timeLeft <= 10 ? 'timer-urgent' : ''} ${timeLeft <= 5 ? 'timer-critical' : ''}`}>
            <svg className="timer-ring" viewBox="0 0 40 40">
              <circle
                className="timer-bg"
                cx="20" cy="20" r="17"
                fill="none"
                strokeWidth="3"
              />
              <circle
                className="timer-progress"
                cx="20" cy="20" r="17"
                fill="none"
                strokeWidth="3"
                strokeDasharray={`${(timeLeft / TIMER_SECONDS) * 106.8} 106.8`}
                strokeLinecap="round"
                transform="rotate(-90 20 20)"
              />
            </svg>
            <span className="timer-text">{timeLeft}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>

        {/* Category Badge */}
        <motion.div
          className="question-category"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="badge badge-primary">{currentQuestion.category}</span>
        </motion.div>

        {/* Question */}
        <motion.h2
          className="question-text"
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {currentQuestion.question}
        </motion.h2>

        {/* Options */}
        <div className="options-grid">
          {currentQuestion.options.map((option, index) => (
            <motion.button
              key={`${currentQuestion.id}-${index}`}
              className={`option-card ${selectedAnswer === index ? 'option-selected' : ''} ${locked && selectedAnswer !== index ? 'option-dimmed' : ''}`}
              style={{ '--option-color': OPTION_COLORS[index] }}
              onClick={() => handleSelect(index)}
              disabled={locked}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + index * 0.08 }}
              whileTap={!locked ? { scale: 0.97 } : {}}
              id={`option-${OPTION_LABELS[index]}`}
            >
              <span className="option-label">{OPTION_LABELS[index]}</span>
              <span className="option-text">{option}</span>
              {selectedAnswer === index && (
                <motion.span
                  className="option-check"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  ✓
                </motion.span>
              )}
            </motion.button>
          ))}
        </div>

        {/* Answer Status */}
        <AnimatePresence>
          {locked && (
            <motion.div
              className="answer-status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="answer-status-text">
                <span className="answer-status-icon">⏳</span>
                Waiting for others... ({answeredCount}/{totalCount})
              </div>
              <div className="teammate-status">
                {teammates.map((tm) => {
                  const hasAnswered = answerStatus[tm.id];
                  return (
                    <div key={tm.id} className={`teammate-dot ${hasAnswered ? 'answered' : ''}`}>
                      <span className="teammate-initial">{tm.nickname.charAt(0)}</span>
                      {hasAnswered && <span className="teammate-check">✓</span>}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
