import { PlayerId } from '../../shared/types';

export interface PlayerSeat {
  playerId: PlayerId;
  username: string;
  avatarSeed: string;
  chips: number;
  packed: boolean;
  blind: boolean;
  betCommitted: number;
  cards?: string[];
}

export interface BaseGameState {
  gameId: string;
  phase: 'waiting' | 'betting' | 'showdown' | 'finished';
  pot: number;
  currentTurnPlayerId?: PlayerId;
  winnerPlayerId?: PlayerId;
  log: string[];
}

export interface GameContext {
  roomId: string;
  players: PlayerSeat[];
  seed?: string;
}

export interface GameDefinition<TState extends BaseGameState, TAction> {
  id: string;
  createInitialState(context: GameContext): TState;
  reduce(state: TState, action: TAction, context: GameContext): TState;
  sanitizeForPlayer(state: TState, playerId: PlayerId): TState;
}
