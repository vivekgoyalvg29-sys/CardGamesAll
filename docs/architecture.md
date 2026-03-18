# Architecture Overview

## Why Expo + Node.js + Socket.IO + PostgreSQL
- **Expo/React Native** provides stable cross-platform delivery with a fast developer experience and straightforward iOS/Android build pipelines.
- **Node.js + TypeScript** keeps shared domain concepts consistent across mobile and backend while enabling fast real-time iteration.
- **Socket.IO** simplifies reliable reconnection, presence, room broadcasts, and fallbacks over mobile networks.
- **PostgreSQL + Prisma** supports durable user/account/profile storage, analytics expansion, and relational room metadata.

## Backend architecture
- **Transport layer:** Express REST APIs for auth/profile/health and Socket.IO for multiplayer actions.
- **Application layer:** Lobby service, room service, player presence service, and game coordinator.
- **Domain layer:** Game-agnostic engine interfaces with Teen Patti plugin implementation.
- **Infrastructure layer:** Config, logging, rate limiting, Prisma-ready persistence adapter, and in-memory state stores for MVP.

## Core domain separation
- `core/game-engine`: plugin contracts and engine registry.
- `games/teen-patti`: Badam Patti rules, betting phases, hand scoring, and state reducer.
- `rooms`: room lifecycle, room codes, shareable links, ready/start flows.
- `players`: identity, session mapping, reconnection/presence.
- `sockets`: event schema, validation, and authoritative action dispatch.

## Scaling strategy
- Keep active game state in memory for the single-node MVP.
- Add Redis pub/sub + state cache for horizontal scaling.
- Persist room snapshots and finished game history to PostgreSQL.
- Use sticky sessions or Socket.IO Redis adapter when multiple realtime nodes are deployed.

## Security and compliance
- JWT-based session identity.
- Input validation with Zod.
- Rate limiting on REST endpoints.
- Server-side validation of all room and game actions.
- Entertainment-only messaging, virtual chips, and no real-money redemption.

## Adding new games
1. Create `services/server/src/games/<new-game>`.
2. Implement the `GameDefinition`, `GameState`, and `GameAction` contracts.
3. Register the game in `gameRegistry`.
4. Add mobile UI components to render that game's table state and action controls.
5. Reuse lobby, room, auth, and presence services unchanged.

## Multiplayer testing checklist
- Two devices log in with separate accounts.
- Player A creates a room, shares code/link, Player B joins.
- Host starts game and validates synchronized state.
- Each action is reflected on both devices in turn order.
- Disconnect/reconnect one player and confirm state resync.
- Attempt invalid actions out of turn and verify server rejection.
