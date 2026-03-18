import React, { createContext, useContext, useMemo, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LobbyScreen } from './src/screens/LobbyScreen';
import { GameTableScreen } from './src/screens/GameTableScreen';
import { socketService } from './src/services/socketService';
import { authApi } from './src/services/authApi';
import { PlayerProfile, RoomState } from './src/types';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Lobby: undefined;
  Table: undefined;
};

interface SessionContextValue {
  token: string | null;
  user: PlayerProfile | null;
  room: RoomState | null;
  setRoom: (room: RoomState | null) => void;
  login: (email: string, username: string) => Promise<string>;
  verify: (email: string, otp: string, username: string) => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);
export const useSession = () => {
  const value = useContext(SessionContext);
  if (!value) throw new Error('Session provider missing');
  return value;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PlayerProfile | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);

  const value = useMemo<SessionContextValue>(
    () => ({
      token,
      user,
      room,
      setRoom,
      login: async (email, username) => {
        const response = await authApi.requestOtp(email, username);
        return response.code;
      },
      verify: async (email, otp, username) => {
        const response = await authApi.verifyOtp(email, otp, username);
        setToken(response.token);
        setUser(response.user);
        socketService.connect(response.token);
        socketService.onRoomState(setRoom);
      }
    }),
    [room, token, user]
  );

  return (
    <SessionContext.Provider value={value}>
      <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: '#08111f' } }}>
        <StatusBar style="light" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!token ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="Lobby" component={LobbyScreen} />
              <Stack.Screen name="Table" component={GameTableScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SessionContext.Provider>
  );
}
