import crypto from 'node:crypto';
import { customAlphabet } from 'nanoid';
import { gameRegistry } from '../core/game-engine/registry';
import { PlayerProfile, RoomId } from '../shared/types';
import { TeenPattiAction, TeenPattiState } from '../games/teen-patti/teenPatti.types';

const roomCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 6);

export interface RoomPlayer extends PlayerProfile {
  isHost: boolean;
  connected: boolean;
  ready: boolean;
}

export interface RoomState {
  id: RoomId;
  code: string;
  hostPlayerId: string;
  gameId: 'teen-patti';
  maxPlayers: number;
  players: RoomPlayer[];
  status: 'lobby' | 'in_game' | 'finished';
  shareLink: string;
  gameState?: TeenPattiState;
}

class RoomService {
  private rooms = new Map<string, RoomState>();

  createRoom(host: PlayerProfile, maxPlayers: number, clientUrl: string) {
    const id = `room_${crypto.randomUUID?.() ?? roomCode()}`;
    const code = roomCode();
    const room: RoomState = {
      id,
      code,
      hostPlayerId: host.id,
      gameId: 'teen-patti',
      maxPlayers,
      status: 'lobby',
      shareLink: `${clientUrl}/join/${code}`,
      players: [{ ...host, isHost: true, connected: true, ready: true }]
    };
    this.rooms.set(id, room);
    return room;
  }

  joinRoom(code: string, player: PlayerProfile) {
    const room = [...this.rooms.values()].find((entry) => entry.code === code);
    if (!room) throw new Error('Room not found.');
    if (room.players.length >= room.maxPlayers) throw new Error('Room is full.');
    const existing = room.players.find((member) => member.id === player.id);
    if (existing) {
      existing.connected = true;
      return room;
    }
    room.players.push({ ...player, isHost: false, connected: true, ready: true });
    return room;
  }

  getRoomById(roomId: string) {
    return this.rooms.get(roomId);
  }

  getRoomByCode(code: string) {
    return [...this.rooms.values()].find((entry) => entry.code === code);
  }

  setPresence(roomId: string, playerId: string, connected: boolean) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    const player = room.players.find((member) => member.id === playerId);
    if (player) player.connected = connected;
  }

  startGame(roomId: string, hostPlayerId: string) {
    const room = this.rooms.get(roomId);
    if (!room) throw new Error('Room not found.');
    if (room.hostPlayerId !== hostPlayerId) throw new Error('Only host can start the game.');
    if (room.players.length < 2) throw new Error('At least 2 players required.');
    room.status = 'in_game';
    room.gameState = gameRegistry['teen-patti'].createInitialState({
      roomId,
      players: room.players.map((player) => ({
        playerId: player.id,
        username: player.username,
        avatarSeed: player.avatarSeed,
        chips: player.virtualChips,
        packed: false,
        blind: true,
        betCommitted: 0
      }))
    });
    return room;
  }

  applyGameAction(roomId: string, action: TeenPattiAction) {
    const room = this.rooms.get(roomId);
    if (!room?.gameState) throw new Error('Game not found.');
    room.gameState = gameRegistry['teen-patti'].reduce(room.gameState, action, {
      roomId,
      players: room.players.map((player) => ({
        playerId: player.id,
        username: player.username,
        avatarSeed: player.avatarSeed,
        chips: player.virtualChips,
        packed: false,
        blind: true,
        betCommitted: 0
      }))
    });
    if (room.gameState.phase === 'finished') room.status = 'finished';
    return room;
  }

  sanitizeRoomForPlayer(room: RoomState, playerId: string) {
    return {
      ...room,
      gameState: room.gameState
        ? gameRegistry['teen-patti'].sanitizeForPlayer(room.gameState, playerId)
        : undefined
    };
  }
}

export const roomService = new RoomService();
