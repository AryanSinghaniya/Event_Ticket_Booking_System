import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../models/User';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

export function authenticate(_req: Request, _res: Response, next: NextFunction): void {
  next();
}
