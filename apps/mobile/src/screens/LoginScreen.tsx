import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors } from '../theme';
import { useSession } from '../../App';

export const LoginScreen = () => {
  const { login, verify } = useSession();
  const [email, setEmail] = useState('player1@example.com');
  const [username, setUsername] = useState('PlayerOne');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);

  const requestOtp = async () => {
    const code = await login(email, username);
    setGeneratedOtp(code);
    setOtp(code);
    Alert.alert('Demo OTP generated', `Use ${code} to continue.`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CardGamesAll</Text>
      <Text style={styles.subtitle}>Badam Patti multiplayer • For entertainment purposes only</Text>
      <TextInput placeholder="Email" placeholderTextColor={colors.muted} style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput placeholder="Username" placeholderTextColor={colors.muted} style={styles.input} value={username} onChangeText={setUsername} />
      <TextInput placeholder="OTP" placeholderTextColor={colors.muted} style={styles.input} value={otp} onChangeText={setOtp} keyboardType="number-pad" />
      <PrimaryButton label="Request OTP" onPress={requestOtp} />
      <View style={{ height: 12 }} />
      <PrimaryButton label="Verify & Enter Lobby" onPress={() => verify(email, otp, username)} disabled={!generatedOtp} />
      <Text style={styles.helper}>Demo mode returns OTP in-app for local development.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background, gap: 12 },
  title: { color: colors.text, fontSize: 34, fontWeight: '800' },
  subtitle: { color: colors.muted, marginBottom: 12 },
  input: { backgroundColor: colors.card, color: colors.text, borderRadius: 14, padding: 14 },
  helper: { color: colors.muted, marginTop: 12 }
});
