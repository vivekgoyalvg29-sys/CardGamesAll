import React from 'react';
import { Alert, FlatList, Share, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors } from '../theme';
import { RootStackParamList, useSession } from '../../App';
import { socketService } from '../services/socketService';

type Props = NativeStackScreenProps<RootStackParamList, 'Lobby'>;

export const LobbyScreen = ({ navigation }: Props) => {
  const { room, user } = useSession();
  if (!room || !user) return null;

  const startGame = async () => {
    const response = await socketService.startRoom(room.id);
    if (!response.ok) return Alert.alert('Error', response.error ?? 'Unable to start game');
    navigation.navigate('Table');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Room {room.code}</Text>
      <Text style={styles.subtitle}>Share the code or invite link with friends.</Text>
      <PrimaryButton label="Share Invite Link" onPress={() => Share.share({ message: room.shareLink })} />
      <FlatList
        style={{ marginTop: 18 }}
        data={room.players}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.playerRow}>
            <View>
              <Text style={styles.playerName}>{item.username} {item.isHost ? '(Host)' : ''}</Text>
              <Text style={styles.playerMeta}>{item.connected ? 'Online' : 'Reconnecting…'} • Chips {item.virtualChips}</Text>
            </View>
          </View>
        )}
      />
      <PrimaryButton label="Start Game" onPress={startGame} disabled={user.id !== room.hostPlayerId || room.players.length < 2} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  subtitle: { color: colors.muted, marginTop: 8, marginBottom: 16 },
  playerRow: { backgroundColor: colors.card, borderRadius: 16, padding: 16, marginBottom: 12 },
  playerName: { color: colors.text, fontWeight: '700', fontSize: 16 },
  playerMeta: { color: colors.muted, marginTop: 4 }
});
