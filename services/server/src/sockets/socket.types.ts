import { z } from 'zod';

export const joinRoomPayloadSchema = z.object({ roomCode: z.string().length(6) });
export const createRoomPayloadSchema = z.object({ maxPlayers: z.number().min(2).max(6) });
export const gameActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('BLIND'), amount: z.number().positive() }),
  z.object({ type: z.literal('CHAAL'), amount: z.number().positive() }),
  z.object({ type: z.literal('PACK') }),
  z.object({ type: z.literal('SHOW') })
]);
