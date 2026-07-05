import { getRandomQuestions } from '../data/questions.js';

/**
 * Default team configurations with distinct colors
 */
const DEFAULT_TEAMS = [
  { name: 'Team Red', color: '#ef4444' },
  { name: 'Team Blue', color: '#3b82f6' },
  { name: 'Team Green', color: '#22c55e' },
  { name: 'Team Yellow', color: '#eab308' },
  { name: 'Team Purple', color: '#a855f7' },
  { name: 'Team Orange', color: '#f97316' },
];

let nextPlayerId = 1;

export class GameRoom {
  constructor(roomCode, hostSocketId, config) {
    this.roomCode = roomCode;
    this.hostSocketId = hostSocketId;
    this.status = 'waiting'; // waiting | playing | revealing | finished
    this.config = {
      totalQuestions: config.totalQuestions || 10,
      category: config.category || 'Random',
      numTeams: config.numTeams || 2,
    };

    // Initialize teams
    this.teams = {};
    for (let i = 0; i < this.config.numTeams; i++) {
      const teamId = `team-${i + 1}`;
      this.teams[teamId] = {
        id: teamId,
        name: DEFAULT_TEAMS[i].name,
        color: DEFAULT_TEAMS[i].color,
        players: [],
        score: 0,
      };
    }

    // Players map: socketId -> player data
    this.players = {};

    // Game state
    this.questions = [];
    this.currentRound = 0;
    this.answers = {}; // { questionId: { playerId: optionIndex } }
    this.roundScores = []; // Array of per-round results

    this.createdAt = Date.now();
  }

  /**
   * Add a player to the room
   */
  addPlayer(socketId, nickname) {
    const playerId = `player-${nextPlayerId++}`;
    const player = {
      id: playerId,
      socketId,
      nickname,
      teamId: null,
    };
    this.players[socketId] = player;
    return player;
  }

  /**
   * Remove a player from the room
   */
  removePlayer(socketId) {
    const player = this.players[socketId];
    if (!player) return null;

    // Remove from team
    if (player.teamId && this.teams[player.teamId]) {
      this.teams[player.teamId].players = this.teams[player.teamId].players.filter(
        p => p.socketId !== socketId
      );
    }

    delete this.players[socketId];
    return player;
  }

  /**
   * Join a team
   */
  joinTeam(socketId, teamId) {
    const player = this.players[socketId];
    if (!player) return false;
    if (!this.teams[teamId]) return false;

    // Remove from current team if any
    if (player.teamId && this.teams[player.teamId]) {
      this.teams[player.teamId].players = this.teams[player.teamId].players.filter(
        p => p.socketId !== socketId
      );
    }

    // Join new team
    player.teamId = teamId;
    this.teams[teamId].players.push({
      id: player.id,
      socketId: player.socketId,
      nickname: player.nickname,
    });

    return true;
  }

  /**
   * Rename a team
   */
  renameTeam(teamId, newName) {
    if (!this.teams[teamId]) return false;
    this.teams[teamId].name = newName.slice(0, 30); // Limit name length
    return true;
  }

  /**
   * Check if game can start (min 2 players per team to avoid guaranteed draws)
   */
  canStart() {
    const teamIds = Object.keys(this.teams);
    return teamIds.every(id => this.teams[id].players.length >= 2);
  }

  /**
   * Start the game
   */
  startGame() {
    if (!this.canStart()) return false;

    this.questions = getRandomQuestions(
      this.config.category,
      this.config.totalQuestions
    );
    this.currentRound = 0;
    this.status = 'playing';
    this.answers = {};
    this.roundScores = [];

    return true;
  }

  /**
   * Get current question
   */
  getCurrentQuestion() {
    if (this.currentRound >= this.questions.length) return null;
    const q = this.questions[this.currentRound];
    return {
      id: q.id,
      question: q.question,
      options: q.options,
      category: q.category,
      round: this.currentRound + 1,
      totalRounds: this.questions.length,
    };
  }

  /**
   * Submit an answer
   */
  submitAnswer(socketId, optionIndex) {
    const player = this.players[socketId];
    if (!player) return false;

    const question = this.getCurrentQuestion();
    if (!question) return false;

    if (!this.answers[question.id]) {
      this.answers[question.id] = {};
    }

    this.answers[question.id][player.id] = optionIndex;
    return true;
  }

  /**
   * Check if all players have answered
   */
  allAnswered() {
    const question = this.getCurrentQuestion();
    if (!question) return false;

    const questionAnswers = this.answers[question.id] || {};
    const totalPlayers = Object.values(this.players).filter(p => p.teamId).length;

    return Object.keys(questionAnswers).length >= totalPlayers;
  }

  /**
   * Get which players have answered for the current round
   */
  getAnswerStatus() {
    const question = this.getCurrentQuestion();
    if (!question) return {};

    const questionAnswers = this.answers[question.id] || {};
    const status = {};

    for (const player of Object.values(this.players)) {
      if (player.teamId) {
        status[player.id] = player.id in questionAnswers;
      }
    }

    return status;
  }

  /**
   * Calculate scores for the current round
   */
  calculateRoundScores() {
    const question = this.getCurrentQuestion();
    if (!question) return null;

    const questionAnswers = this.answers[question.id] || {};
    const teamResults = {};

    for (const [teamId, team] of Object.entries(this.teams)) {
      const playerAnswers = [];

      for (const player of team.players) {
        const answer = questionAnswers[player.id];
        playerAnswers.push({
          playerId: player.id,
          nickname: player.nickname,
          answer: answer !== undefined ? answer : -1,
          answerText: answer !== undefined ? question.options[answer] : 'No answer',
        });
      }

      // Count matching answers
      const answerCounts = {};
      for (const pa of playerAnswers) {
        if (pa.answer >= 0) {
          answerCounts[pa.answer] = (answerCounts[pa.answer] || 0) + 1;
        }
      }

      // Find the most popular answer
      let maxCount = 0;
      let matchedAnswer = -1;
      for (const [answer, count] of Object.entries(answerCounts)) {
        if (count > maxCount) {
          maxCount = count;
          matchedAnswer = parseInt(answer);
        }
      }

      // Score: +100 per matched player
      const matchedPlayers = maxCount;
      const totalTeamPlayers = team.players.length;
      const isPerfectSync = matchedPlayers === totalTeamPlayers && totalTeamPlayers > 1;
      const baseScore = matchedPlayers * 100;
      const bonusScore = isPerfectSync ? 200 : 0;
      const roundScore = baseScore + bonusScore;

      // Update team score
      team.score += roundScore;

      teamResults[teamId] = {
        teamId,
        teamName: team.name,
        teamColor: team.color,
        playerAnswers,
        matchedPlayers,
        totalPlayers: totalTeamPlayers,
        isPerfectSync,
        roundScore,
        totalScore: team.score,
        matchedAnswer: matchedAnswer >= 0 ? question.options[matchedAnswer] : null,
      };
    }

    const roundResult = {
      round: this.currentRound + 1,
      question: question,
      teamResults,
    };

    this.roundScores.push(roundResult);
    return roundResult;
  }

  /**
   * Move to next round
   */
  nextRound() {
    this.currentRound++;
    if (this.currentRound >= this.questions.length) {
      this.status = 'finished';
      return false; // Game over
    }
    this.status = 'playing';
    return true; // More rounds
  }

  /**
   * Calculate final results including player awards
   */
  calculateFinalResults() {
    // Team leaderboard sorted by score
    const leaderboard = Object.values(this.teams)
      .map(team => {
        const totalPossibleMatches = this.questions.length * team.players.length;
        const actualMatches = this.roundScores.reduce((sum, round) => {
          const tr = round.teamResults[team.id];
          return sum + (tr ? tr.matchedPlayers : 0);
        }, 0);
        const syncPercentage = totalPossibleMatches > 0
          ? Math.round((actualMatches / totalPossibleMatches) * 100)
          : 0;

        return {
          teamId: team.id,
          teamName: team.name,
          teamColor: team.color,
          score: team.score,
          syncPercentage,
          playerCount: team.players.length,
        };
      })
      .sort((a, b) => {
        // If scores are tied, randomize order
        if (b.score === a.score) return Math.random() - 0.5;
        return b.score - a.score;
      });

    // Player awards
    const playerStats = {};
    for (const player of Object.values(this.players)) {
      if (!player.teamId) continue;
      playerStats[player.id] = {
        id: player.id,
        nickname: player.nickname,
        teamId: player.teamId,
        matchCount: 0,
        uniqueCount: 0,
        totalAnswers: 0,
      };
    }

    // Calculate per-player stats
    for (const round of this.roundScores) {
      for (const [teamId, tr] of Object.entries(round.teamResults)) {
        // Find the majority answer for this team
        const answerCounts = {};
        for (const pa of tr.playerAnswers) {
          if (pa.answer >= 0) {
            answerCounts[pa.answer] = (answerCounts[pa.answer] || 0) + 1;
          }
        }

        let majorityAnswer = -1;
        let maxCount = 0;
        for (const [answer, count] of Object.entries(answerCounts)) {
          if (count > maxCount) {
            maxCount = count;
            majorityAnswer = parseInt(answer);
          }
        }

        for (const pa of tr.playerAnswers) {
          const stats = playerStats[pa.playerId];
          if (!stats) continue;
          stats.totalAnswers++;

          if (pa.answer === majorityAnswer) {
            stats.matchCount++;
          }

          // Check if this player's answer was unique (only they chose it)
          if (pa.answer >= 0 && answerCounts[pa.answer] === 1) {
            stats.uniqueCount++;
          }
        }
      }
    }

    // Calculate pair match percentages
    const playerList = Object.values(playerStats);
    let bestPair = { player1: null, player2: null, matchPct: 0 };
    let worstPair = { player1: null, player2: null, matchPct: 100 };

    for (let i = 0; i < playerList.length; i++) {
      for (let j = i + 1; j < playerList.length; j++) {
        const p1 = playerList[i];
        const p2 = playerList[j];
        let matches = 0;
        let total = 0;

        for (const round of this.roundScores) {
          for (const tr of Object.values(round.teamResults)) {
            const a1 = tr.playerAnswers.find(pa => pa.playerId === p1.id);
            const a2 = tr.playerAnswers.find(pa => pa.playerId === p2.id);
            if (a1 && a2 && a1.answer >= 0 && a2.answer >= 0) {
              total++;
              if (a1.answer === a2.answer) matches++;
            }
          }
        }

        const pct = total > 0 ? Math.round((matches / total) * 100) : 0;
        if (pct > bestPair.matchPct) {
          bestPair = { player1: p1.nickname, player2: p2.nickname, matchPct: pct };
        }
        if (total > 0 && pct < worstPair.matchPct) {
          worstPair = { player1: p1.nickname, player2: p2.nickname, matchPct: pct };
        }
      }
    }

    // Awards
    const sortedByMatch = [...playerList].sort((a, b) => b.matchCount - a.matchCount);
    const sortedByUnique = [...playerList].sort((a, b) => b.uniqueCount - a.uniqueCount);

    const awards = {
      mostPredictable: sortedByMatch[0] ? {
        emoji: '🧠',
        title: 'Most Predictable',
        player: sortedByMatch[0].nickname,
        stat: `Matched ${sortedByMatch[0].matchCount}/${sortedByMatch[0].totalAnswers} times`,
      } : null,
      chaosMaker: sortedByUnique[0] ? {
        emoji: '😈',
        title: 'Chaos Maker',
        player: sortedByUnique[0].nickname,
        stat: `${sortedByUnique[0].uniqueCount} unique answers`,
      } : null,
      perfectPartner: bestPair.player1 ? {
        emoji: '🤝',
        title: 'Perfect Partners',
        player: `${bestPair.player1} & ${bestPair.player2}`,
        stat: `${bestPair.matchPct}% match`,
      } : null,
      differentSpecies: worstPair.player1 ? {
        emoji: '👽',
        title: 'Different Species',
        player: `${worstPair.player1} & ${worstPair.player2}`,
        stat: `${worstPair.matchPct}% match`,
      } : null,
    };

    return { leaderboard, awards };
  }

  /**
   * Get serializable room state for clients
   */
  getState() {
    return {
      roomCode: this.roomCode,
      hostSocketId: this.hostSocketId,
      status: this.status,
      config: this.config,
      teams: this.teams,
      players: Object.values(this.players).map(p => ({
        id: p.id,
        nickname: p.nickname,
        teamId: p.teamId,
      })),
      currentRound: this.currentRound,
      totalRounds: this.questions.length,
    };
  }
}
