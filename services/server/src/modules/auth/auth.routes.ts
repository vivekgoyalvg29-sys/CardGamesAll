import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { authService } from './auth.service';
import { requestOtpSchema, verifyOtpSchema } from './auth.schemas';

export const authRouter = Router();

authRouter.post('/request-otp', (req, res) => {
  const payload = requestOtpSchema.parse(req.body);
  const response = authService.requestOtp(payload.email, payload.username);
  res.status(StatusCodes.OK).json(response);
});

authRouter.post('/verify-otp', (req, res) => {
  const payload = verifyOtpSchema.parse(req.body);
  const response = authService.verifyOtp(payload.email, payload.otp, payload.username);
  res.status(StatusCodes.OK).json(response);
});
