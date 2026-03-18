import jwt from 'jsonwebtoken';
import { customAlphabet } from 'nanoid';
import { env } from '../../config/env';
import { PlayerProfile, SessionPayload } from '../../shared/types';

const otp = customAlphabet('0123456789', 6);

class AuthService {
  private otpStore = new Map<string, string>();
  private users = new Map<string, PlayerProfile>();

  requestOtp(email: string, username?: string) {
    const code = otp();
    this.otpStore.set(email, code);

    const existing = this.users.get(email);
    if (!existing) {
      this.users.set(email, {
        id: `user_${email.replace(/[^a-z0-9]/gi, '').toLowerCase()}`,
        email,
        username: username ?? email.split('@')[0],
        avatarSeed: email,
        virtualChips: 10_000
      });
    }

    return { code, message: 'OTP generated for development flow.' };
  }

  verifyOtp(email: string, code: string, username?: string) {
    const expected = this.otpStore.get(email);
    if (!expected || expected !== code) {
      throw new Error('Invalid OTP');
    }

    const user = this.users.get(email)!;
    const updated: PlayerProfile = {
      ...user,
      username: username ?? user.username
    };
    this.users.set(email, updated);
    this.otpStore.delete(email);

    const payload: SessionPayload = { sub: updated.id, email: updated.email };
    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });

    return { token, user: updated };
  }

  authenticate(token: string): SessionPayload {
    return jwt.verify(token, env.JWT_SECRET) as SessionPayload;
  }

  getUserById(id: string) {
    return [...this.users.values()].find((user) => user.id === id) ?? null;
  }
}

export const authService = new AuthService();
