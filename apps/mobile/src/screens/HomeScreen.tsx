import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors } from '../theme';
import { useSession, RootStackParamList } from '../../App';
import { socketService } from '../services/socketService';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export const HomeScreen = ({ navigation }: Props) => {
  const { user, setRoom } = useSession();
  const [roomCode, setRoomCode] = useState('');

  const createRoom = async () => {
    const response = await socketService.createRoom(4);
    if (!response.ok || !response.room) return Alert.alert('Error', response.error ?? 'Unable to create room');
    setRoom(response.room);
    navigation.navigate('Lobby');
  };

  const joinRoom = async () => {
    const response = await socketService.joinRoom(roomCode.toUpperCase());
    if (!response.ok || !response.room) return Alert.alert('Error', response.error ?? 'Unable to join room');
    setRoom(response.room);
    navigation.navigate('Lobby');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {user?.username}</Text>
      <Text style={styles.subtitle}>Create or join a private Badam Patti room.</Text>
      <PrimaryButton label="Create Room (4 Players)" onPress={createRoom} />
      <Text style={styles.label}>Join with room code</Text>
      <TextInput style={styles.input} value={roomCode} onChangeText={setRoomCode} placeholder="ABC123" placeholderTextColor={colors.muted} autoCapitalize="characters" maxLength={6} />
      <PrimaryButton label="Join Room" onPress={joinRoom} disabled={roomCode.length !== 6} />
      <Text style={styles.disclaimer}>No real-money rewards. Virtual chips only.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center', gap: 14 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  subtitle: { color: colors.muted, marginBottom: 18 },
  label: { color: colors.text, fontWeight: '600', marginTop: 12 },
  input: { backgroundColor: colors.card, color: colors.text, borderRadius: 14, padding: 14 },
  disclaimer: { color: colors.muted, marginTop: 20, textAlign: 'center' }
});
