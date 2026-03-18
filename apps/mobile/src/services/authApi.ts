import { config } from './config';
import { PlayerProfile } from '../types';

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${config.apiUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response.json();
}

export const authApi = {
  requestOtp(email: string, username: string): Promise<{ code: string }> {
    return post('/auth/request-otp', { email, username });
  },
  verifyOtp(email: string, otp: string, username: string): Promise<{ token: string; user: PlayerProfile }> {
    return post('/auth/verify-otp', { email, otp, username });
  }
};
