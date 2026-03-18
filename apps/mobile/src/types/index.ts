export interface PlayerProfile {
  id: string;
  email: string;
  username: string;
  avatarSeed: string;
  virtualChips: number;
}

export interface TablePlayer {
  playerId: string;
  username: string;
  avatarSeed: string;
  chips: number;
  packed: boolean;
  blind: boolean;
  betCommitted: number;
  cards: string[];
}

export interface TeenPattiState {
  gameId: 'teen-patti';
  phase: 'waiting' | 'betting' | 'showdown' | 'finished';
  pot: number;
  currentTurnPlayerId?: string;
  winnerPlayerId?: string;
  log: string[];
  players: TablePlayer[];
  currentBet: number;
  bootAmount: number;
}

export interface RoomPlayer extends PlayerProfile {
  isHost: boolean;
  connected: boolean;
  ready: boolean;
}

export interface RoomState {
  id: string;
  code: string;
  hostPlayerId: string;
  gameId: 'teen-patti';
  maxPlayers: number;
  players: RoomPlayer[];
  status: 'lobby' | 'in_game' | 'finished';
  shareLink: string;
  gameState?: TeenPattiState;
}
