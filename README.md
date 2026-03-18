# CardGamesAll

Cross-platform mobile multiplayer card-game platform with a production-ready Badam Patti (Teen Patti variant) MVP.

## Tech stack
- **Mobile:** Expo + React Native + TypeScript
- **Backend:** Node.js + TypeScript + Express + Socket.IO
- **Data layer:** PostgreSQL via Prisma (schema-ready) with in-memory fallbacks for local gameplay state
- **Realtime:** Socket.IO with authoritative server-side game engine

## Monorepo structure
- `apps/mobile` — Expo mobile client
- `services/server` — Node.js backend, websocket server, lobby/game engine
- `docs/architecture.md` — architecture decisions and extension guidance

## Quick start
### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Update values as needed.

### 3. Start backend
```bash
npm run dev:server
```

### 4. Start mobile app
```bash
npm run dev:mobile
```
Then run on iOS/Android using Expo.

## Multiplayer MVP flow
1. Login with email + OTP demo flow.
2. Create a private room and select 2–6 players.
3. Invite players with room code or deep link.
4. Host starts the game when all players are ready.
5. Players receive real-time turn updates and can pack, play blind, chaal, or request show.
6. Reconnect with the same user token to resume presence and sync state.

## Environment variables
See `.env.example` for shared and server configuration.

## Deployment readiness
- Backend is container/deployment ready with `npm run build`.
- Expo app is configured for iOS and Android builds.
- Server keeps gameplay authoritative and validates actions for anti-cheat.

## Compliance guardrails
- Virtual chips only.
- Entertainment disclaimer surfaced in app.
- No real-money or withdrawable value flows.
- Privacy policy stub and store-compliance notes documented in `docs/architecture.md`.

## Testing
### Backend
```bash
npm --workspace @cardgames/server run test
```

### Frontend type check
```bash
npm --workspace @cardgames/mobile run typecheck
```

## Extending with new games
Add a new game plugin implementing the `GameDefinition` contract in `services/server/src/core/game-engine`. Detailed steps are in `docs/architecture.md`.
