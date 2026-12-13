import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/AppError';
import { bookingService } from '../services/booking.service';
import { BookEventInput } from '../validators/booking.validator';

export async function bookEvent(
  req: Request<{ id: string }, unknown, BookEventInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
    }

    const booking = await bookingService.bookEvent(
      req.user.id,
      req.params.id,
      req.body.tickets
    );
    res.status(201).json({ booking });
  } catch (error) {
    next(error);
  }
}

export async function getMyBookings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
    }

    const bookings = await bookingService.getMyBookings(req.user.id);
    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
}

export async function cancelBooking(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
    }

    const booking = await bookingService.cancelBooking(req.user.id, req.params.id);
    res.status(200).json({ booking });
  } catch (error) {
    next(error);
  }
}
