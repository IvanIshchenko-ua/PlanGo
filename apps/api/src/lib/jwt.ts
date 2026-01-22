import jwt from 'jsonwebtoken';
import { AuthPayload } from '../types';

const accessSecret = process.env.API_JWT_SECRET || 'change_me';
const accessExpiry = process.env.API_JWT_EXPIRY || '15m';
const refreshSecret = process.env.API_REFRESH_SECRET || 'change_me_refresh';
const refreshExpiry = process.env.API_REFRESH_EXPIRY || '7d';

export function signAccessToken(payload: AuthPayload) {
  return jwt.sign(payload, accessSecret, { expiresIn: accessExpiry } as jwt.SignOptions);
}

export function signRefreshToken(payload: AuthPayload) {
  return jwt.sign(payload, refreshSecret, { expiresIn: refreshExpiry } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): AuthPayload {
  return jwt.verify(token, accessSecret) as AuthPayload;
}

export function verifyRefreshToken(token: string): AuthPayload {
  return jwt.verify(token, refreshSecret) as AuthPayload;
}
