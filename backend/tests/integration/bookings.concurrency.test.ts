import request from 'supertest';
import app from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import { createRegularUserAndToken } from '../helpers/auth.helper';

describe('POST /api/events/:id/book concurrency', () => {
  it('allows only one of 5 parallel booking requests to succeed for an event with 1 seat', async () => {
    const event = await Event.create({
      code: 'RACE-2026',
      name: 'Hot Ticket Concert',
      venue: 'Stadium',
      category: 'concert',
      startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      price: 100000,
      seatsAvailable: 1,
    });

    const users = await Promise.all(
      Array.from({ length: 5 }, () => createRegularUserAndToken())
    );

    const responses = await Promise.all(
      users.map(({ token }) =>
        request(app)
          .post(`/api/events/${event._id.toString()}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: 1 })
      )
    );

    const successes = responses.filter((res) => res.status === 201);
    const failures = responses.filter((res) => res.status !== 201);

    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(4);
    for (const failure of failures) {
      expect(failure.status).toBe(409);
      expect(failure.body.error.code).toBe('INSUFFICIENT_SEATS');
    }

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent).not.toBeNull();
    expect(updatedEvent!.seatsAvailable).toBe(0);
    expect(updatedEvent!.seatsAvailable).toBeGreaterThanOrEqual(0);

    const bookingCount = await Booking.countDocuments({
      event: event._id,
      status: 'confirmed',
    });
    expect(bookingCount).toBe(1);
  });

  it('allows only one of 5 parallel cancel requests for the same booking to succeed and restores seats once', async () => {
    const event = await Event.create({
      code: 'RACE-CANCEL-2026',
      name: 'Cancel Race Concert',
      venue: 'Stadium',
      category: 'concert',
      startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      price: 100000,
      seatsAvailable: 10,
    });

    const { token } = await createRegularUserAndToken();

    const bookRes = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.booking.id;

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Authorization', `Bearer ${token}`)
      )
    );

    const successes = responses.filter((res) => res.status === 200);
    const failures = responses.filter((res) => res.status !== 200);

    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(4);
    for (const failure of failures) {
      expect(failure.status).toBe(409);
      expect(failure.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
    }

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent!.seatsAvailable).toBe(10);

    const updatedBooking = await Booking.findById(bookingId);
    expect(updatedBooking!.status).toBe('cancelled');
  });
});
