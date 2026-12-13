import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError, ConflictError } from '../errors/AppError';

interface MongoDuplicateKeyError {
  code?: number;
  keyPattern?: Record<string, unknown>;
  keyValue?: Record<string, unknown>;
}

function mapMongoDuplicateError(err: MongoDuplicateKeyError): ConflictError {
  const keys = { ...err.keyPattern, ...err.keyValue };

  if ('code' in keys) {
    return new ConflictError('Event code already exists', 'DUPLICATE_EVENT_CODE');
  }
  if ('email' in keys) {
    return new ConflictError('Email is already registered', 'EMAIL_ALREADY_EXISTS');
  }

  return new ConflictError('Resource already exists', 'CONFLICT');
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    const message = err.issues.map((issue) => issue.message).join('; ');
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: message || 'Invalid request payload',
      },
    });
    return;
  }

  const normalizedError =
    typeof err === 'object' &&
    err !== null &&
    (err as MongoDuplicateKeyError).code === 11000
      ? mapMongoDuplicateError(err as MongoDuplicateKeyError)
      : err;

  if (normalizedError instanceof AppError) {
    res.status(normalizedError.statusCode).json({
      error: {
        code: normalizedError.code,
        message: normalizedError.message,
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    },
  });
}
