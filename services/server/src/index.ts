import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';
import { env } from './config/env';
import { registerSocketServer } from './sockets/socket.server';

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: env.CLIENT_URL,
    credentials: true
  }
});

registerSocketServer(io);

server.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
