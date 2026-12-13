import { NextFunction, Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { RegisterInput } from '../validators/auth.validator';

export async function register(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await authService.register(req.body);
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}
