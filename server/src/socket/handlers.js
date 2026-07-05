import { roomManager } from '../game/RoomManager.js';
import { getCategories } from '../data/questions.js';

/**
 * Register all socket event handlers
 */
export function registerHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`[Connect] ${socket.id}`);

    // ──────────────────────────────────────────
    // ROOM CREATION
    // ──────────────────────────────────────────
    socket.on('create-room', (data, callback) => {
      try {
        const { nickname, numTeams, totalQuestions, category } = data;

        if (!nickname || !numTeams || !totalQuestions) {
          return callback({ error: 'Missing required fields' });
        }

        const room = roomManager.createRoom(socket.id, {
          numTeams: Math.min(Math.max(numTeams, 2), 6),
          totalQuestions,
          category: category || 'Random',
        });

        // Host auto-joins as player
        const player = room.addPlayer(socket.id, nickname);
        socket.join(room.roomCode);

        console.log(`[Room Created] ${room.roomCode} by ${nickname}`);

        callback({
          success: true,
          roomCode: room.roomCode,
          playerId: player.id,
          roomState: room.getState(),
        });
      } catch (err) {
        console.error('[create-room error]', err);
        callback({ error: 'Failed to create room' });
      }
    });

    // ──────────────────────────────────────────
    // JOIN ROOM
    // ──────────────────────────────────────────
    socket.on('join-room', (data, callback) => {
      try {
        const { roomCode, nickname } = data;

        if (!roomCode || !nickname) {
          return callback({ error: 'Missing room code or nickname' });
        }

        const room = roomManager.getRoom(roomCode);
        if (!room) {
          return callback({ error: 'Room not found' });
        }
        if (room.status !== 'waiting') {
          return callback({ error: 'Game already in progress' });
        }

        const player = room.addPlayer(socket.id, nickname);
        roomManager.associateSocket(socket.id, roomCode);
        socket.join(roomCode);

        console.log(`[Join] ${nickname} → Room ${roomCode}`);

        // Notify all players in room
        io.to(roomCode).emit('room-updated', room.getState());

        callback({
          success: true,
          playerId: player.id,
          roomState: room.getState(),
        });
      } catch (err) {
        console.error('[join-room error]', err);
        callback({ error: 'Failed to join room' });
      }
    });

    // ──────────────────────────────────────────
    // JOIN TEAM
    // ──────────────────────────────────────────
    socket.on('join-team', (data) => {
      const room = roomManager.getRoomBySocket(socket.id);
      if (!room) return;

      const success = room.joinTeam(socket.id, data.teamId);
      if (success) {
        console.log(`[Team Join] ${socket.id} → ${data.teamId}`);
        io.to(room.roomCode).emit('room-updated', room.getState());
      }
    });

    // ──────────────────────────────────────────
    // RENAME TEAM
    // ──────────────────────────────────────────
    socket.on('rename-team', (data) => {
      const room = roomManager.getRoomBySocket(socket.id);
      if (!room) return;
      if (socket.id !== room.hostSocketId) return; // Host only

      const success = room.renameTeam(data.teamId, data.newName);
      if (success) {
        io.to(room.roomCode).emit('room-updated', room.getState());
      }
    });

    // ──────────────────────────────────────────
    // START GAME
    // ──────────────────────────────────────────
    socket.on('start-game', (_, callback) => {
      const room = roomManager.getRoomBySocket(socket.id);
      if (!room) return callback?.({ error: 'Room not found' });
      if (socket.id !== room.hostSocketId) return callback?.({ error: 'Only host can start' });

      const started = room.startGame();
      if (!started) {
        return callback?.({ error: 'All teams must have at least 1 player' });
      }

      const question = room.getCurrentQuestion();
      console.log(`[Game Start] Room ${room.roomCode}, ${room.questions.length} questions`);

      io.to(room.roomCode).emit('game-started', {
        roomState: room.getState(),
      });

      io.to(room.roomCode).emit('new-question', {
        question,
        answerStatus: room.getAnswerStatus(),
      });

      callback?.({ success: true });
    });

    // ──────────────────────────────────────────
    // SUBMIT ANSWER
    // ──────────────────────────────────────────
    socket.on('submit-answer', (data) => {
      const room = roomManager.getRoomBySocket(socket.id);
      if (!room || room.status !== 'playing') return;

      const submitted = room.submitAnswer(socket.id, data.optionIndex);
      if (!submitted) return;

      const player = room.players[socket.id];
      console.log(`[Answer] ${player?.nickname} → Option ${data.optionIndex}`);

      // Broadcast updated answer status (who has answered)
      io.to(room.roomCode).emit('answer-status', {
        answerStatus: room.getAnswerStatus(),
      });

      // Check if all players answered
      if (room.allAnswered()) {
        // Calculate round scores
        room.status = 'revealing';
        const roundResult = room.calculateRoundScores();

        // Small delay for dramatic effect
        setTimeout(() => {
          io.to(room.roomCode).emit('round-reveal', {
            roundResult,
            roomState: room.getState(),
          });
        }, 500);
      }
    });

    // ──────────────────────────────────────────
    // NEXT ROUND
    // ──────────────────────────────────────────
    socket.on('next-round', () => {
      const room = roomManager.getRoomBySocket(socket.id);
      if (!room) return;
      if (socket.id !== room.hostSocketId) return;

      const hasMore = room.nextRound();

      if (hasMore) {
        const question = room.getCurrentQuestion();
        io.to(room.roomCode).emit('new-question', {
          question,
          answerStatus: room.getAnswerStatus(),
        });
      } else {
        // Game finished
        const finalResults = room.calculateFinalResults();
        io.to(room.roomCode).emit('game-finished', {
          finalResults,
          roomState: room.getState(),
        });
      }
    });

    // ──────────────────────────────────────────
    // PLAY AGAIN
    // ──────────────────────────────────────────
    socket.on('play-again', () => {
      const room = roomManager.getRoomBySocket(socket.id);
      if (!room) return;
      if (socket.id !== room.hostSocketId) return;

      // Reset game state but keep teams and players
      room.status = 'waiting';
      room.currentRound = 0;
      room.questions = [];
      room.answers = {};
      room.roundScores = [];
      for (const team of Object.values(room.teams)) {
        team.score = 0;
      }

      io.to(room.roomCode).emit('room-updated', room.getState());
    });

    // ──────────────────────────────────────────
    // GET CATEGORIES
    // ──────────────────────────────────────────
    socket.on('get-categories', (_, callback) => {
      callback({ categories: ['Random', ...getCategories()] });
    });

    // ──────────────────────────────────────────
    // DISCONNECT
    // ──────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`[Disconnect] ${socket.id}`);
      const result = roomManager.handleDisconnect(socket.id);

      if (result && !result.roomDeleted) {
        io.to(result.room.roomCode).emit('room-updated', result.room.getState());
        if (result.player) {
          io.to(result.room.roomCode).emit('player-left', {
            nickname: result.player.nickname,
          });
        }
      }
    });
  });
}
