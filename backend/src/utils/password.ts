import bcrypt from 'bcrypt';

const BCRYPT_SALT_ROUNDS = 10;

/** Hashes a plain-text password with bcrypt before persistence. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

/** Verifies a plain-text password against a stored bcrypt hash. */
export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}
