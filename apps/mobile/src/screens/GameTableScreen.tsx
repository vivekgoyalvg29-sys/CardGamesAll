import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { PrimaryButton } from '../components/PrimaryButton';
import { useSession } from '../../App';
import { socketService } from '../services/socketService';

export const GameTableScreen = () => {
  const { room, user } = useSession();
  if (!room || !user || !room.gameState) {
    return <View style={styles.container}><Text style={styles.title}>Waiting for game state…</Text></View>;
  }

  const isTurn = room.gameState.currentTurnPlayerId === user.id;
  const act = async (action: Record<string, unknown>) => {
    const response = await socketService.sendAction(room.id, action);
    if (!response.ok) Alert.alert('Action rejected', response.error ?? 'Unknown error');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Badam Patti Table</Text>
      <Text style={styles.meta}>Pot: {room.gameState.pot} • Current bet: {room.gameState.currentBet}</Text>
      <Text style={styles.meta}>Turn: {room.players.find((player) => player.id === room.gameState?.currentTurnPlayerId)?.username ?? '—'}</Text>
      {room.gameState.players.map((player) => (
        <View key={player.playerId} style={styles.playerCard}>
          <Text style={styles.playerName}>{player.username}</Text>
          <Text style={styles.playerMeta}>{player.blind ? 'Blind' : 'Seen'} • Chips {player.chips} • Bet {player.betCommitted}</Text>
          <Text style={styles.cards}>{player.cards.join('   ')}</Text>
          {room.gameState.winnerPlayerId === player.playerId ? <Text style={styles.winner}>Winner</Text> : null}
        </View>
      ))}
      <View style={styles.actions}>
        <PrimaryButton label="Blind 20" onPress={() => act({ type: 'BLIND', amount: 20 })} disabled={!isTurn} />
        <PrimaryButton label="Chaal 40" onPress={() => act({ type: 'CHAAL', amount: 40 })} disabled={!isTurn} />
        <PrimaryButton label="Pack" onPress={() => act({ type: 'PACK' })} disabled={!isTurn} />
        <PrimaryButton label="Show" onPress={() => act({ type: 'SHOW' })} />
      </View>
      <View style={styles.logBox}>
        {room.gameState.log.map((entry, index) => (
          <Text key={`${entry}-${index}`} style={styles.logEntry}>{entry}</Text>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 14 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  meta: { color: colors.muted },
  playerCard: { backgroundColor: colors.card, borderRadius: 18, padding: 16 },
  playerName: { color: colors.text, fontSize: 18, fontWeight: '700' },
  playerMeta: { color: colors.muted, marginVertical: 6 },
  cards: { color: colors.text, fontSize: 20, letterSpacing: 2 },
  actions: { gap: 12, marginTop: 12 },
  logBox: { backgroundColor: '#0f172a', borderRadius: 14, padding: 16, marginTop: 18 },
  logEntry: { color: colors.muted, marginBottom: 6 },
  winner: { color: colors.success, fontWeight: '700', marginTop: 8 }
});
