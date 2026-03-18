import { GameContext, GameDefinition } from '../../core/game-engine/types';
import { TeenPattiAction, TeenPattiState } from './teenPatti.types';

const suits = ['S', 'H', 'D', 'C'];
const ranks = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];

const buildDeck = () => suits.flatMap((suit) => ranks.map((rank) => `${rank}${suit}`));

const shuffle = (deck: string[]) => {
  const cloned = [...deck];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor((i + 1) * 0.5) % (i + 1);
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
};

const nextActivePlayer = (state: TeenPattiState, fromIndex: number) => {
  const total = state.players.length;
  for (let step = 1; step <= total; step += 1) {
    const candidate = state.players[(fromIndex + step) % total];
    if (!candidate.packed && candidate.chips > 0) return candidate.playerId;
  }
  return undefined;
};

const evaluateWinner = (state: TeenPattiState) => {
  const active = state.players.filter((player) => !player.packed);
  if (active.length === 1) return active[0].playerId;
  return [...active].sort((a, b) => a.cards.join('').localeCompare(b.cards.join('')))[0]?.playerId;
};

export const teenPattiDefinition: GameDefinition<TeenPattiState, TeenPattiAction> = {
  id: 'teen-patti',
  createInitialState(context: GameContext) {
    const deck = shuffle(buildDeck());
    const players = context.players.map((player) => ({
      ...player,
      chips: player.chips - 10,
      packed: false,
      blind: true,
      betCommitted: 10,
      cards: [deck.pop()!, deck.pop()!, deck.pop()!]
    }));

    return {
      gameId: 'teen-patti',
      phase: 'betting',
      deck,
      players,
      bootAmount: 10,
      currentBet: 20,
      pot: players.reduce((sum, player) => sum + player.betCommitted, 0),
      currentTurnPlayerId: players[0]?.playerId,
      log: ['Game started with boot amount 10.']
    };
  },
  reduce(state, action, _context) {
    if (state.phase === 'finished') return state;

    const playerIndex = 'playerId' in action ? state.players.findIndex((player) => player.playerId === action.playerId) : 0;
    const player = state.players[playerIndex];
    if ('playerId' in action && player?.playerId !== state.currentTurnPlayerId && action.type !== 'SHOW') {
      throw new Error('It is not your turn.');
    }

    const nextState: TeenPattiState = {
      ...state,
      players: state.players.map((seat) => ({ ...seat })),
      log: [...state.log]
    };

    switch (action.type) {
      case 'START_GAME':
        return state;
      case 'BLIND':
      case 'CHAAL': {
        if (!player || player.packed) throw new Error('Inactive player cannot bet.');
        const minAmount = action.type === 'BLIND' ? state.currentBet / 2 : state.currentBet;
        if (action.amount < minAmount) throw new Error('Bet below current requirement.');
        if (player.chips < action.amount) throw new Error('Insufficient chips.');
        nextState.players[playerIndex].chips -= action.amount;
        nextState.players[playerIndex].betCommitted += action.amount;
        nextState.players[playerIndex].blind = action.type === 'BLIND';
        nextState.pot += action.amount;
        nextState.currentBet = Math.max(nextState.currentBet, action.amount);
        nextState.log.push(`${player.username} played ${action.type.toLowerCase()} for ${action.amount}.`);
        break;
      }
      case 'PACK':
        if (!player || player.packed) throw new Error('Player already packed.');
        nextState.players[playerIndex].packed = true;
        nextState.log.push(`${player.username} packed.`);
        break;
      case 'SHOW': {
        const winnerPlayerId = evaluateWinner(nextState);
        nextState.phase = 'finished';
        nextState.winnerPlayerId = winnerPlayerId;
        nextState.log.push(`${player?.username ?? 'A player'} requested show.`);
        nextState.log.push(`Winner is ${nextState.players.find((seat) => seat.playerId === winnerPlayerId)?.username ?? 'unknown'}.`);
        return nextState;
      }
      default:
        return nextState;
    }

    const winnerPlayerId = evaluateWinner(nextState);
    const activePlayers = nextState.players.filter((seat) => !seat.packed);
    if (activePlayers.length === 1) {
      nextState.phase = 'finished';
      nextState.winnerPlayerId = winnerPlayerId;
      nextState.log.push(`Winner is ${activePlayers[0].username}.`);
      return nextState;
    }

    nextState.currentTurnPlayerId = nextActivePlayer(nextState, playerIndex);
    return nextState;
  },
  sanitizeForPlayer(state, playerId) {
    return {
      ...state,
      players: state.players.map((player) => ({
        ...player,
        cards: player.playerId === playerId || state.phase === 'finished' ? player.cards : ['🂠', '🂠', '🂠']
      }))
    };
  }
};
