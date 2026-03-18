export type PlayerId = string;
export type RoomId = string;
export type GameId = 'teen-patti';

export interface PlayerProfile {
  id: PlayerId;
  email: string;
  username: string;
  avatarSeed: string;
  virtualChips: number;
}

export interface SessionPayload {
  sub: string;
  email: string;
}
