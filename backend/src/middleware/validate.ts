import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodSchema } from 'zod';
import { ValidationError } from '../errors/AppError';

/**
 * Validates and sanitizes req.body using the given Zod schema,
 * stripping unrecognized fields (such as client-supplied roles).
 */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}

/** Validates req.query using the given Zod schema. */
export function validateQuery<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query) as unknown as Request['query'];
      next();
    } catch (error) {
      next(error);
    }
  };
}

/** Validates that a route parameter is a valid MongoDB ObjectId. */
export function validateObjectId(paramName = 'id') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const value = req.params[paramName];
    if (!value || !mongoose.isValidObjectId(value)) {
      next(new ValidationError(`Invalid ${paramName} format`, 'INVALID_ID'));
      return;
    }
    next();
  };
}
