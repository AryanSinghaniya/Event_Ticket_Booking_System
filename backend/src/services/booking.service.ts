import { ConflictError, NotFoundError } from '../errors/AppError';
import { BookingStatus } from '../models/Booking';
import { BookingDocument, bookingRepository } from '../repositories/booking.repository';
import { eventRepository } from '../repositories/event.repository';

export interface PublicBooking {
  id: string;
  user: string;
  event: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt?: Date;
}

function toPublicBooking(booking: BookingDocument): PublicBooking {
  return {
    id: booking._id.toString(),
    user: booking.user.toString(),
    event: booking.event.toString(),
    tickets: booking.tickets,
    unitPrice: booking.unitPrice,
    totalPrice: booking.totalPrice,
    status: booking.status,
    bookedAt: booking.bookedAt,
    ...(booking.cancelledAt ? { cancelledAt: booking.cancelledAt } : {}),
  };
}

async function throwReservationFailure(eventId: string, now: Date): Promise<never> {
  const existing = await eventRepository.findById(eventId);
  if (!existing) {
    throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
  }
  if (existing.startsAt <= now) {
    throw new ConflictError(
      'Cannot book an event that has already started',
      'EVENT_ALREADY_STARTED'
    );
  }
  throw new ConflictError('Not enough seats available', 'INSUFFICIENT_SEATS');
}

export const bookingService = {
  async bookEvent(
    userId: string,
    eventId: string,
    tickets: number
  ): Promise<PublicBooking> {
    const now = new Date();
    const reservedEvent = await eventRepository.reserveSeats(eventId, tickets, now);

    if (!reservedEvent) {
      return throwReservationFailure(eventId, now);
    }

    const unitPrice = reservedEvent.price;
    const totalPrice = unitPrice * tickets;

    try {
      const created = await bookingRepository.create({
        user: userId,
        event: reservedEvent._id.toString(),
        tickets,
        unitPrice,
        totalPrice,
        status: 'confirmed',
        bookedAt: new Date(),
      });

      return toPublicBooking(created);
    } catch (error) {
      // Restore reserved seats if persisting the booking document fails unexpectedly
      await eventRepository.incrementSeats(eventId, tickets);
      throw error;
    }
  },
};
