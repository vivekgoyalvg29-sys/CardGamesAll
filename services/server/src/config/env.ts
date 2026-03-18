import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../../.env' });
dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  CLIENT_URL: z.string().default('http://localhost:8081'),
  JWT_SECRET: z.string().min(8).default('change-me'),
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/cardgames'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().default(120),
  APP_NAME: z.string().default('CardGamesAll')
});

export const env = envSchema.parse(process.env);
