import test from 'node:test';
import assert from 'node:assert/strict';
import { teenPattiDefinition } from '../src/games/teen-patti/teenPatti.engine';

test('teen patti flow advances turns and resolves winner on pack/show', () => {
  const initial = teenPattiDefinition.createInitialState({
    roomId: 'room_1',
    players: [
      { playerId: 'a', username: 'A', avatarSeed: 'a', chips: 1000, packed: false, blind: true, betCommitted: 0 },
      { playerId: 'b', username: 'B', avatarSeed: 'b', chips: 1000, packed: false, blind: true, betCommitted: 0 }
    ]
  });

  const afterBlind = teenPattiDefinition.reduce(initial, { type: 'BLIND', playerId: 'a', amount: 20 }, { roomId: 'room_1', players: [] });
  assert.equal(afterBlind.currentTurnPlayerId, 'b');

  const afterPack = teenPattiDefinition.reduce(afterBlind, { type: 'PACK', playerId: 'b' }, { roomId: 'room_1', players: [] });
  assert.equal(afterPack.phase, 'finished');
  assert.equal(afterPack.winnerPlayerId, 'a');
});
