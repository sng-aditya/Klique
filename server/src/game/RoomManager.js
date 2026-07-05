import { GameRoom } from './GameRoom.js';
import { customAlphabet } from 'nanoid';

// Generate 6-digit numeric room codes
const generateRoomCode = customAlphabet('0123456789', 6);

class RoomManager {
  constructor() {
    this.rooms = new Map(); // roomCode -> GameRoom
    this.socketToRoom = new Map(); // socketId -> roomCode
  }

  /**
   * Create a new game room
   */
  createRoom(hostSocketId, config) {
    // Generate unique room code
    let roomCode;
    do {
      roomCode = generateRoomCode();
    } while (this.rooms.has(roomCode));

    const room = new GameRoom(roomCode, hostSocketId, config);
    this.rooms.set(roomCode, room);
    this.socketToRoom.set(hostSocketId, roomCode);

    return room;
  }

  /**
   * Get a room by code
   */
  getRoom(roomCode) {
    return this.rooms.get(roomCode) || null;
  }

  /**
   * Get room by socket ID
   */
  getRoomBySocket(socketId) {
    const roomCode = this.socketToRoom.get(socketId);
    if (!roomCode) return null;
    return this.rooms.get(roomCode) || null;
  }

  /**
   * Map a socket to a room
   */
  associateSocket(socketId, roomCode) {
    this.socketToRoom.set(socketId, roomCode);
  }

  /**
   * Handle player disconnect
   */
  handleDisconnect(socketId) {
    const room = this.getRoomBySocket(socketId);
    if (!room) return null;

    const player = room.removePlayer(socketId);
    this.socketToRoom.delete(socketId);

    // If host disconnected and room is in waiting state, transfer host
    if (socketId === room.hostSocketId) {
      const remainingPlayers = Object.keys(room.players);
      if (remainingPlayers.length > 0) {
        room.hostSocketId = remainingPlayers[0];
      } else {
        // No players left, delete room
        this.rooms.delete(room.roomCode);
        return { room, player, roomDeleted: true };
      }
    }

    return { room, player, roomDeleted: false };
  }

  /**
   * Delete a room
   */
  deleteRoom(roomCode) {
    const room = this.rooms.get(roomCode);
    if (room) {
      // Clean up socket associations
      for (const socketId of Object.keys(room.players)) {
        this.socketToRoom.delete(socketId);
      }
      this.rooms.delete(roomCode);
    }
  }
}

// Singleton
export const roomManager = new RoomManager();
