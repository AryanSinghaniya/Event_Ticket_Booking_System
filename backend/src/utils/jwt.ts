import jwt, { SignOptions } from 'jsonwebtoken';
import { UserRole } from '../models/User';

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
}

const DEFAULT_JWT_EXPIRES_IN = '1d';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is not defined');
  }

  return 'dev-secret-change-me';
}

export function signToken(payload: AuthTokenPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    DEFAULT_JWT_EXPIRES_IN) as SignOptions['expiresIn'];

  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}
