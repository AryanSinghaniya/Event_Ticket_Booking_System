import { NextFunction, Request, Response } from 'express';
import { errorHandler } from '../../src/middleware/errorHandler';

function createMockResponse() {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return res as unknown as Response & {
    status: jest.Mock;
    json: jest.Mock;
  };
}

describe('errorHandler middleware', () => {
  const mockReq = {} as Request;
  const mockNext = jest.fn() as NextFunction;

  it('maps unknown errors to 500 INTERNAL_ERROR without leaking details', () => {
    const res = createMockResponse();

    errorHandler(new Error('Sensitive DB stack trace'), mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      },
    });
  });

  it('maps Mongo duplicate key error (11000) for event code to 409 DUPLICATE_EVENT_CODE', () => {
    const res = createMockResponse();

    errorHandler(
      { code: 11000, keyPattern: { code: 1 }, keyValue: { code: 'CONF-2026' } },
      mockReq,
      res,
      mockNext
    );

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'DUPLICATE_EVENT_CODE',
        message: 'Event code already exists',
      },
    });
  });

  it('maps Mongo duplicate key error (11000) for email to 409 EMAIL_ALREADY_EXISTS', () => {
    const res = createMockResponse();

    errorHandler(
      { code: 11000, keyPattern: { email: 1 }, keyValue: { email: 'a@b.com' } },
      mockReq,
      res,
      mockNext
    );

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'Email is already registered',
      },
    });
  });

  it('maps generic Mongo duplicate key error (11000) to 409 CONFLICT', () => {
    const res = createMockResponse();

    errorHandler({ code: 11000, keyPattern: { slug: 1 } }, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'CONFLICT',
        message: 'Resource already exists',
      },
    });
  });
});
