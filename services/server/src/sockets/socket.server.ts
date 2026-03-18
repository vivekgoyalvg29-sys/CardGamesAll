import { Server } from 'socket.io';
import { authService } from '../modules/auth/auth.service';
import { env } from '../config/env';
import { roomService } from '../rooms/room.service';
import { createRoomPayloadSchema, gameActionSchema, joinRoomPayloadSchema } from './socket.types';

const userSockets = new Map<string, string>();

export const registerSocketServer = (io: Server) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token as string;
      const session = authService.authenticate(token);
      socket.data.session = session;
      next();
    } catch (_error) {
      next(new Error('Unauthorized'));
    }
  });

  const emitPersonalizedRoomState = (roomId: string) => {
    const room = roomService.getRoomById(roomId);
    if (!room) return;
    room.players.forEach((player) => {
      const socketId = userSockets.get(player.id);
      if (socketId) {
        io.to(socketId).emit('room:state', roomService.sanitizeRoomForPlayer(room, player.id));
      }
    });
  };

  io.on('connection', (socket) => {
    const session = socket.data.session;
    const user = authService.getUserById(session.sub);
    if (!user) {
      socket.disconnect();
      return;
    }

    userSockets.set(user.id, socket.id);

    socket.on('room:create', (payload, callback) => {
      try {
        const { maxPlayers } = createRoomPayloadSchema.parse(payload);
        const room = roomService.createRoom(user, maxPlayers, env.CLIENT_URL);
        socket.data.roomId = room.id;
        socket.join(room.id);
        callback({ ok: true, room: roomService.sanitizeRoomForPlayer(room, user.id) });
      } catch (error) {
        callback({ ok: false, error: (error as Error).message });
      }
    });

    socket.on('room:join', (payload, callback) => {
      try {
        const { roomCode } = joinRoomPayloadSchema.parse(payload);
        const room = roomService.joinRoom(roomCode, user);
        socket.data.roomId = room.id;
        socket.join(room.id);
        emitPersonalizedRoomState(room.id);
        callback({ ok: true, room: roomService.sanitizeRoomForPlayer(room, user.id) });
      } catch (error) {
        callback({ ok: false, error: (error as Error).message });
      }
    });

    socket.on('room:start', ({ roomId }, callback) => {
      try {
        roomService.startGame(roomId, user.id);
        emitPersonalizedRoomState(roomId);
        callback({ ok: true });
      } catch (error) {
        callback({ ok: false, error: (error as Error).message });
      }
    });

    socket.on('game:action', ({ roomId, action }, callback) => {
      try {
        roomService.applyGameAction(roomId, { ...gameActionSchema.parse(action), playerId: user.id } as any);
        emitPersonalizedRoomState(roomId);
        callback({ ok: true });
      } catch (error) {
        callback({ ok: false, error: (error as Error).message });
      }
    });

    socket.on('room:sync', ({ roomCode }, callback) => {
      const room = roomService.getRoomByCode(roomCode);
      if (!room) return callback({ ok: false, error: 'Room not found.' });
      roomService.setPresence(room.id, user.id, true);
      socket.data.roomId = room.id;
      socket.join(room.id);
      emitPersonalizedRoomState(room.id);
      return callback({ ok: true, room: roomService.sanitizeRoomForPlayer(room, user.id) });
    });

    socket.on('disconnect', () => {
      userSockets.delete(user.id);
      if (socket.data.roomId) {
        roomService.setPresence(socket.data.roomId, user.id, false);
        emitPersonalizedRoomState(socket.data.roomId);
      }
    });
  });
};
