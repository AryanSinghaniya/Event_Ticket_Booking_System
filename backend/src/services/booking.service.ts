import { ConflictError, ForbiddenError, NotFoundError } from '../errors/AppError';
import { BookingStatus } from '../models/Booking';
import { EventCategory } from '../models/Event';
import {
  BookingDocument,
  bookingRepository,
  PopulatedBookingDocument,
} from '../repositories/booking.repository';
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

export interface PopulatedBookingEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
}

export interface PublicBookingWithEvent extends Omit<PublicBooking, 'event'> {
  event: PopulatedBookingEvent;
}

function toBookingBase(booking: Pick<BookingDocument, '_id' | 'user' | 'tickets' | 'unitPrice' | 'totalPrice' | 'status' | 'bookedAt' | 'cancelledAt'>) {
  return {
    id: booking._id.toString(),
    user: booking.user.toString(),
    tickets: booking.tickets,
    unitPrice: booking.unitPrice,
    totalPrice: booking.totalPrice,
    status: booking.status,
    bookedAt: booking.bookedAt,
    ...(booking.cancelledAt ? { cancelledAt: booking.cancelledAt } : {}),
  };
}

function toPublicBooking(booking: BookingDocument): PublicBooking {
  return {
    ...toBookingBase(booking),
    event: booking.event.toString(),
  };
}

function toPublicBookingWithEvent(
  booking: PopulatedBookingDocument
): PublicBookingWithEvent {
  return {
    ...toBookingBase(booking),
    event: {
      id: booking.event._id.toString(),
      code: booking.event.code,
      name: booking.event.name,
      venue: booking.event.venue,
      category: booking.event.category,
      startsAt: booking.event.startsAt,
    },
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

  async getMyBookings(userId: string): Promise<PublicBookingWithEvent[]> {
    const bookings = await bookingRepository.findByUserIdWithEvent(userId);
    return bookings.map(toPublicBookingWithEvent);
  },

  async cancelBooking(userId: string, bookingId: string): Promise<PublicBooking> {
    const existing = await bookingRepository.findById(bookingId);
    if (!existing) {
      throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
    }
    if (existing.user.toString() !== userId) {
      throw new ForbiddenError('You cannot cancel another user booking', 'FORBIDDEN');
    }
    if (existing.status !== 'confirmed') {
      throw new ConflictError('Booking is already cancelled', 'BOOKING_ALREADY_CANCELLED');
    }

    const event = await eventRepository.findById(existing.event.toString());
    if (event && event.startsAt <= new Date()) {
      throw new ConflictError(
        'Cannot cancel a booking for an event that has already started',
        'EVENT_ALREADY_STARTED'
      );
    }

    const cancelled = await bookingRepository.cancelIfConfirmed(
      bookingId,
      userId,
      new Date()
    );
    if (!cancelled) {
      throw new ConflictError('Booking is already cancelled', 'BOOKING_ALREADY_CANCELLED');
    }

    await eventRepository.incrementSeats(
      cancelled.event.toString(),
      cancelled.tickets
    );

    return toPublicBooking(cancelled);
  },
};
