import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import { createRegularUserAndToken } from '../helpers/auth.helper';

describe('POST /api/bookings/:id/cancel', () => {
  const sampleEventData = {
    code: 'CANCEL-2026',
    name: 'Cancellable Concert',
    venue: 'Main Arena',
    category: 'concert' as const,
    startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    price: 150000,
    seatsAvailable: 10,
  };

  it('cancels a confirmed booking with 200, sets cancelledAt, restores event seatsAvailable, and returns updated booking', async () => {
    const { token } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);

    const bookRes = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.booking.id;

    const afterBookEvent = await Event.findById(event._id);
    expect(afterBookEvent!.seatsAvailable).toBe(7);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking).toBeDefined();
    expect(cancelRes.body.booking.id).toBe(bookingId);
    expect(cancelRes.body.booking.status).toBe('cancelled');
    expect(cancelRes.body.booking.tickets).toBe(3);
    expect(Number.isNaN(Date.parse(cancelRes.body.booking.cancelledAt))).toBe(false);

    const storedBooking = await Booking.findById(bookingId);
    expect(storedBooking).not.toBeNull();
    expect(storedBooking!.status).toBe('cancelled');
    expect(storedBooking!.cancelledAt).toBeInstanceOf(Date);

    const restoredEvent = await Event.findById(event._id);
    expect(restoredEvent!.seatsAvailable).toBe(10);
  });

  it('returns 403 when another user tries to cancel and leaves booking and seats unchanged', async () => {
    const { token: ownerToken } = await createRegularUserAndToken();
    const { token: otherToken } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);

    const bookRes = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 3 });

    const bookingId = bookRes.body.booking.id;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(cancelRes.status).toBe(403);
    expect(cancelRes.body.error).toEqual({
      code: 'FORBIDDEN',
      message: expect.any(String),
    });

    const unchangedBooking = await Booking.findById(bookingId);
    expect(unchangedBooking!.status).toBe('confirmed');
    expect(unchangedBooking!.cancelledAt).toBeUndefined();

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent!.seatsAvailable).toBe(7);
  });

  it('returns 404 when the booking id does not exist', async () => {
    const { token } = await createRegularUserAndToken();
    const unknownId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post(`/api/bookings/${unknownId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({
      code: 'BOOKING_NOT_FOUND',
      message: expect.any(String),
    });
  });

  it('returns 400 when the booking id format is invalid', async () => {
    const { token } = await createRegularUserAndToken();

    const res = await request(app)
      .post('/api/bookings/not-a-valid-id/cancel')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: 'INVALID_ID',
      message: expect.any(String),
    });
  });

  it('returns 401 when no authentication token is provided', async () => {
    const unknownId = new mongoose.Types.ObjectId().toString();

    const res = await request(app).post(`/api/bookings/${unknownId}/cancel`);

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 409 EVENT_ALREADY_STARTED when cancelling a booking whose event startsAt is in the past and leaves booking and seats unchanged', async () => {
    const { user, token } = await createRegularUserAndToken();
    const pastEvent = await Event.create({
      ...sampleEventData,
      code: 'PAST-CANCEL-2026',
      startsAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      seatsAvailable: 10,
    });

    const booking = await Booking.create({
      user: user._id,
      event: pastEvent._id,
      tickets: 3,
      unitPrice: pastEvent.price,
      totalPrice: pastEvent.price * 3,
      status: 'confirmed',
      bookedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });

    const res = await request(app)
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'EVENT_ALREADY_STARTED',
      message: expect.any(String),
    });

    const unchangedBooking = await Booking.findById(booking._id);
    expect(unchangedBooking!.status).toBe('confirmed');
    expect(unchangedBooking!.cancelledAt).toBeUndefined();

    const unchangedEvent = await Event.findById(pastEvent._id);
    expect(unchangedEvent!.seatsAvailable).toBe(10);
  });

  it('returns 409 BOOKING_ALREADY_CANCELLED when cancelling an already cancelled booking and does not increment seats twice', async () => {
    const { token } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);

    const bookRes = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    const bookingId = bookRes.body.booking.id;

    const firstCancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(firstCancelRes.status).toBe(200);

    const secondCancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(secondCancelRes.status).toBe(409);
    expect(secondCancelRes.body.error).toEqual({
      code: 'BOOKING_ALREADY_CANCELLED',
      message: expect.any(String),
    });

    const eventAfter = await Event.findById(event._id);
    expect(eventAfter!.seatsAvailable).toBe(10);
  });
});
