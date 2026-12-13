import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../../src/errors/AppError';
import { signToken, verifyToken } from '../../src/utils/jwt';

describe('jwt utils', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('throws when JWT_SECRET is missing in production', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';

    expect(() => signToken({ sub: 'user-1', role: 'user' })).toThrow(
      'JWT_SECRET is not defined'
    );
  });

  it('uses configured JWT_SECRET when set', () => {
    process.env.JWT_SECRET = 'custom-unit-secret';

    const token = signToken({ sub: 'user-1', role: 'admin' });
    const payload = verifyToken(token);

    expect(payload).toEqual({ sub: 'user-1', role: 'admin' });
  });

  it('throws UnauthorizedError when token payload is a string instead of an object', () => {
    process.env.JWT_SECRET = 'custom-unit-secret';
    const token = jwt.sign('plain-string-payload', 'custom-unit-secret');

    expect(() => verifyToken(token)).toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when token payload is missing sub or has invalid role', () => {
    process.env.JWT_SECRET = 'custom-unit-secret';
    const missingSubToken = jwt.sign({ role: 'user' }, 'custom-unit-secret');
    const invalidRoleToken = jwt.sign(
      { sub: 'user-1', role: 'superadmin' },
      'custom-unit-secret'
    );

    expect(() => verifyToken(missingSubToken)).toThrow(UnauthorizedError);
    expect(() => verifyToken(invalidRoleToken)).toThrow(UnauthorizedError);
  });
});
