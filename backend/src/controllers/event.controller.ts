import { NextFunction, Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { CreateEventInput } from '../validators/event.validator';

export async function createEvent(
  req: Request<unknown, unknown, CreateEventInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
}
