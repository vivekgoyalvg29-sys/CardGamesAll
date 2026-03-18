import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { authRouter } from './modules/auth/auth.routes';
import { healthRouter } from './modules/health/health.routes';

export const createApp = () => {
  const app = express();
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(express.json());
  app.use(
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      limit: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get('/', (_req, res) => {
    res.json({
      name: env.APP_NAME,
      disclaimer: 'For entertainment purposes only',
      realtime: 'socket.io'
    });
  });

  app.use('/health', healthRouter);
  app.use('/auth', authRouter);
  return app;
};
