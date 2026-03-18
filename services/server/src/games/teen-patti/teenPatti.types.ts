import { BaseGameState } from '../../core/game-engine/types';

export type TeenPattiAction =
  | { type: 'START_GAME' }
  | { type: 'BLIND'; playerId: string; amount: number }
  | { type: 'CHAAL'; playerId: string; amount: number }
  | { type: 'PACK'; playerId: string }
  | { type: 'SHOW'; playerId: string };

export interface TeenPattiState extends BaseGameState {
  gameId: 'teen-patti';
  deck: string[];
  players: Array<{
    playerId: string;
    username: string;
    avatarSeed: string;
    chips: number;
    packed: boolean;
    blind: boolean;
    betCommitted: number;
    cards: string[];
  }>;
  bootAmount: number;
  currentBet: number;
}
