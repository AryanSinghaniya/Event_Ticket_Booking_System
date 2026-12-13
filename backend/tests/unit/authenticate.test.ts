import { Request, Response } from 'express';
import { UnauthorizedError } from '../../src/errors/AppError';
import { authenticate } from '../../src/middleware/authenticate';
import { signToken } from '../../src/utils/jwt';

describe('authenticate middleware (unit)', () => {
  const mockRes = {} as Response;

  it('passes UnauthorizedError when Authorization header is Bearer with only whitespace', () => {
    const req = { headers: { authorization: 'Bearer    ' } } as Request;
    const next = jest.fn();

    authenticate(req, mockRes, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(UnauthorizedError);
    expect(err.code).toBe('UNAUTHORIZED');
  });

  it('passes UnauthorizedError when Authorization header does not start with Bearer', () => {
    const req = { headers: { authorization: 'Basic abc123' } } as Request;
    const next = jest.fn();

    authenticate(req, mockRes, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toBeInstanceOf(UnauthorizedError);
  });

  it('sets req.user and calls next() with no error for a valid Bearer token', () => {
    const token = signToken({ sub: 'user-42', role: 'admin' });
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = jest.fn();

    authenticate(req, mockRes, next);

    expect(req.user).toEqual({ id: 'user-42', role: 'admin' });
    expect(next).toHaveBeenCalledWith();
  });
});
