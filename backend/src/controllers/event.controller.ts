import { NextFunction, Request, Response } from 'express';
import { eventService } from '../services/event.service';
import {
  AddSeatsInput,
  CreateEventInput,
  UpdateEventInput,
} from '../validators/event.validator';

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

export async function listEvents(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const events = await eventService.listUpcomingEvents();
    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

export async function searchEvents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const name = typeof req.query.name === 'string' ? req.query.name : '';
    const events = await eventService.searchUpcomingEvents(name);
    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
}

export async function updateEvent(
  req: Request<{ id: string }, unknown, UpdateEventInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);
    res.status(200).json({ event });
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function addSeats(
  req: Request<{ id: string }, unknown, AddSeatsInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.addSeats(req.params.id, req.body.seats);
    res.status(200).json({ event });
  } catch (error) {
    next(error);
  }
}
