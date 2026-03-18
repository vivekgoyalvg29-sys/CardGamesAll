import { io, Socket } from 'socket.io-client';
import { config } from './config';
import { RoomState } from '../types';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(config.socketUrl, { auth: { token } });
  }

  onRoomState(handler: (room: RoomState) => void) {
    this.socket?.on('room:state', handler);
  }

  createRoom(maxPlayers: number) {
    return this.emitAck<{ ok: boolean; room?: RoomState; error?: string }>('room:create', { maxPlayers });
  }

  joinRoom(roomCode: string) {
    return this.emitAck<{ ok: boolean; room?: RoomState; error?: string }>('room:join', { roomCode });
  }

  startRoom(roomId: string) {
    return this.emitAck<{ ok: boolean; error?: string }>('room:start', { roomId });
  }

  sendAction(roomId: string, action: Record<string, unknown>) {
    return this.emitAck<{ ok: boolean; error?: string }>('game:action', { roomId, action });
  }

  private emitAck<T>(event: string, payload: unknown): Promise<T> {
    return new Promise((resolve) => {
      this.socket?.emit(event, payload, (response: T) => resolve(response));
    });
  }
}

export const socketService = new SocketService();
