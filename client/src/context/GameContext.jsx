import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { useSocket } from './SocketContext';

const GameContext = createContext(null);

const initialState = {
  playerId: null,
  roomCode: null,
  roomState: null,
  currentQuestion: null,
  answerStatus: {},
  selectedAnswer: null,
  roundResult: null,
  finalResults: null,
  screen: 'home', // home | create | join | lobby | question | reveal | dashboard
  toast: null,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_PLAYER_ID':
      return { ...state, playerId: action.payload };
    case 'SET_ROOM':
      return { ...state, roomCode: action.payload.roomCode, roomState: action.payload.roomState };
    case 'UPDATE_ROOM':
      return { ...state, roomState: action.payload };
    case 'SET_SCREEN':
      return { ...state, screen: action.payload };
    case 'SET_QUESTION':
      return {
        ...state,
        currentQuestion: action.payload.question,
        answerStatus: action.payload.answerStatus,
        selectedAnswer: null,
        screen: 'question',
      };
    case 'UPDATE_ANSWER_STATUS':
      return { ...state, answerStatus: action.payload };
    case 'SET_SELECTED_ANSWER':
      return { ...state, selectedAnswer: action.payload };
    case 'SET_ROUND_RESULT':
      return {
        ...state,
        roundResult: action.payload.roundResult,
        roomState: action.payload.roomState,
        screen: 'reveal',
      };
    case 'SET_FINAL_RESULTS':
      return {
        ...state,
        finalResults: action.payload.finalResults,
        roomState: action.payload.roomState,
        screen: 'dashboard',
      };
    case 'SHOW_TOAST':
      return { ...state, toast: action.payload };
    case 'HIDE_TOAST':
      return { ...state, toast: null };
    case 'RESET':
      return { ...initialState };
    case 'BACK_TO_LOBBY':
      return {
        ...state,
        currentQuestion: null,
        answerStatus: {},
        selectedAnswer: null,
        roundResult: null,
        finalResults: null,
        screen: 'lobby',
      };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const { socket } = useSocket();
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Listen to socket events
  useEffect(() => {
    if (!socket) return;

    const handlers = {
      'room-updated': (roomState) => {
        dispatch({ type: 'UPDATE_ROOM', payload: roomState });
        // If room went back to waiting (play again), go to lobby
        if (roomState.status === 'waiting' && state.screen === 'dashboard') {
          dispatch({ type: 'BACK_TO_LOBBY' });
        }
      },
      'game-started': ({ roomState }) => {
        dispatch({ type: 'UPDATE_ROOM', payload: roomState });
      },
      'new-question': ({ question, answerStatus }) => {
        dispatch({ type: 'SET_QUESTION', payload: { question, answerStatus } });
      },
      'answer-status': ({ answerStatus }) => {
        dispatch({ type: 'UPDATE_ANSWER_STATUS', payload: answerStatus });
      },
      'round-reveal': ({ roundResult, roomState }) => {
        dispatch({ type: 'SET_ROUND_RESULT', payload: { roundResult, roomState } });
      },
      'game-finished': ({ finalResults, roomState }) => {
        dispatch({ type: 'SET_FINAL_RESULTS', payload: { finalResults, roomState } });
      },
      'player-left': ({ nickname }) => {
        dispatch({ type: 'SHOW_TOAST', payload: `${nickname} left the game` });
        setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 3000);
      },
    };

    for (const [event, handler] of Object.entries(handlers)) {
      socket.on(event, handler);
    }

    return () => {
      for (const event of Object.keys(handlers)) {
        socket.off(event);
      }
    };
  }, [socket, state.screen]);

  // Actions
  const createRoom = useCallback((data, callback) => {
    socket?.emit('create-room', data, callback);
  }, [socket]);

  const joinRoom = useCallback((data, callback) => {
    socket?.emit('join-room', data, callback);
  }, [socket]);

  const joinTeam = useCallback((teamId) => {
    socket?.emit('join-team', { teamId });
  }, [socket]);

  const renameTeam = useCallback((teamId, newName) => {
    socket?.emit('rename-team', { teamId, newName });
  }, [socket]);

  const startGame = useCallback((callback) => {
    socket?.emit('start-game', null, callback);
  }, [socket]);

  const submitAnswer = useCallback((optionIndex) => {
    socket?.emit('submit-answer', { optionIndex });
    dispatch({ type: 'SET_SELECTED_ANSWER', payload: optionIndex });
  }, [socket]);

  const nextRound = useCallback(() => {
    socket?.emit('next-round');
  }, [socket]);

  const playAgain = useCallback(() => {
    socket?.emit('play-again');
  }, [socket]);

  const setScreen = useCallback((screen) => {
    dispatch({ type: 'SET_SCREEN', payload: screen });
  }, []);

  const setRoom = useCallback((roomCode, roomState) => {
    dispatch({ type: 'SET_ROOM', payload: { roomCode, roomState } });
  }, []);

  const setPlayerId = useCallback((id) => {
    dispatch({ type: 'SET_PLAYER_ID', payload: id });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const showToast = useCallback((message) => {
    dispatch({ type: 'SHOW_TOAST', payload: message });
    setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 3000);
  }, []);

  const value = {
    ...state,
    createRoom,
    joinRoom,
    joinTeam,
    renameTeam,
    startGame,
    submitAnswer,
    nextRound,
    playAgain,
    setScreen,
    setRoom,
    setPlayerId,
    resetGame,
    showToast,
    isHost: state.roomState?.hostSocketId === socket?.id,
    myPlayer: state.roomState?.players?.find(p => p.id === state.playerId),
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
