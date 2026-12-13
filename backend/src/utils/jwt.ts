import jwt, { SignOptions } from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/AppError';
import { USER_ROLES, UserRole } from '../models/User';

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

export function verifyToken(token: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.role !== 'string' ||
      !(USER_ROLES as readonly string[]).includes(decoded.role)
    ) {
      throw new UnauthorizedError('Invalid token payload', 'INVALID_TOKEN');
    }

    return {
      sub: decoded.sub,
      role: decoded.role as UserRole,
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Invalid or expired token', 'INVALID_TOKEN');
  }
}
