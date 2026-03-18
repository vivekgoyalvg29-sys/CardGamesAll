import { z } from 'zod';

export const requestOtpSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(24).optional()
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/),
  username: z.string().min(3).max(24).optional()
});
