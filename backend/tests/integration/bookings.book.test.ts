import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import {
  createAdminUserAndToken,
  createRegularUserAndToken,
} from '../helpers/auth.helper';

describe('POST /api/events/:id/book (validation & auth)', () => {
  const sampleEventData = {
    code: 'BOOK-2026',
    name: 'Bookable Concert',
    venue: 'Main Arena',
    category: 'concert' as const,
    startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    price: 150000,
    seatsAvailable: 50,
  };

  it('returns 401 when no authentication token is provided', async () => {
    const created = await Event.create(sampleEventData);

    const res = await request(app)
      .post(`/api/events/${created._id.toString()}/book`)
      .send({ tickets: 2 });

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 404 when the event id does not exist', async () => {
    const { token } = await createRegularUserAndToken();
    const unknownId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post(`/api/events/${unknownId}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it.each([
    ['0', { tickets: 0 }],
    ['-1', { tickets: -1 }],
    ['2.5', { tickets: 2.5 }],
    ['"abc"', { tickets: 'abc' }],
    ['null', { tickets: null }],
    ['missing', {}],
  ])(
    'returns 400 with VALIDATION_ERROR and leaves seatsAvailable unchanged when tickets is %s',
    async (_label, payload) => {
      const { token } = await createRegularUserAndToken();
      const created = await Event.create(sampleEventData);

      const res = await request(app)
        .post(`/api/events/${created._id.toString()}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });

      const unchanged = await Event.findById(created._id);
      expect(unchanged!.seatsAvailable).toBe(50);
      expect(await Booking.countDocuments()).toBe(0);
    }
  );

  it('rejects booking an event whose startsAt is in the past and leaves seats unchanged', async () => {
    const { token } = await createRegularUserAndToken();
    const pastEvent = await Event.create({
      ...sampleEventData,
      code: 'PAST-BOOK-2026',
      startsAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      seatsAvailable: 30,
    });

    const res = await request(app)
      .post(`/api/events/${pastEvent._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'EVENT_ALREADY_STARTED',
      message: expect.any(String),
    });

    const unchanged = await Event.findById(pastEvent._id);
    expect(unchanged!.seatsAvailable).toBe(30);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('rejects booking when tickets exceed seatsAvailable with 409 and leaves seats unchanged', async () => {
    const { token } = await createRegularUserAndToken();
    const event = await Event.create({
      ...sampleEventData,
      code: 'LIMITED-2026',
      seatsAvailable: 5,
    });

    const res = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 6 });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'INSUFFICIENT_SEATS',
      message: expect.any(String),
    });

    const unchanged = await Event.findById(event._id);
    expect(unchanged!.seatsAvailable).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('succeeds when booking exactly the remaining seatsAvailable', async () => {
    const { user, token } = await createRegularUserAndToken();
    const event = await Event.create({
      ...sampleEventData,
      code: 'EXACT-2026',
      price: 150000,
      seatsAvailable: 5,
    });

    const res = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 5 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toBeDefined();
    expect(res.body.booking.user).toBe(user._id.toString());
    expect(res.body.booking.event).toBe(event._id.toString());
    expect(res.body.booking.tickets).toBe(5);
    expect(res.body.booking.unitPrice).toBe(150000);
    expect(res.body.booking.totalPrice).toBe(750000);
    expect(res.body.booking.status).toBe('confirmed');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent!.seatsAvailable).toBe(0);
  });

  it('creates a confirmed booking with unitPrice snapshot, totalPrice, bookedAt, and decrements seatsAvailable', async () => {
    const { user, token } = await createRegularUserAndToken();
    const event = await Event.create({
      ...sampleEventData,
      code: 'VALID-BOOK-2026',
      price: 250000,
      seatsAvailable: 20,
    });

    const res = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toBeDefined();
    expect(res.body.booking.id).toEqual(expect.any(String));
    expect(res.body.booking.user).toBe(user._id.toString());
    expect(res.body.booking.event).toBe(event._id.toString());
    expect(res.body.booking.tickets).toBe(3);
    expect(res.body.booking.unitPrice).toBe(250000);
    expect(res.body.booking.totalPrice).toBe(750000);
    expect(res.body.booking.status).toBe('confirmed');
    expect(Number.isNaN(Date.parse(res.body.booking.bookedAt))).toBe(false);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent!.seatsAvailable).toBe(17);

    const savedBooking = await Booking.findById(res.body.booking.id);
    expect(savedBooking).not.toBeNull();
    expect(savedBooking!.user.toString()).toBe(user._id.toString());
    expect(savedBooking!.event.toString()).toBe(event._id.toString());
    expect(savedBooking!.tickets).toBe(3);
    expect(savedBooking!.unitPrice).toBe(250000);
    expect(savedBooking!.totalPrice).toBe(750000);
    expect(savedBooking!.status).toBe('confirmed');
    expect(savedBooking!.bookedAt).toBeInstanceOf(Date);
  });

  it('keeps existing booking unitPrice and totalPrice unchanged after admin changes event price', async () => {
    const { token: adminToken } = await createAdminUserAndToken();
    const { token: userToken } = await createRegularUserAndToken();

    const event = await Event.create({
      ...sampleEventData,
      code: 'PRICE-LOCK-2026',
      price: 250000,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.booking.id;

    const updateRes = await request(app)
      .put(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: event.code,
        name: event.name,
        venue: event.venue,
        category: event.category,
        startsAt: event.startsAt.toISOString(),
        price: 500000,
        seatsAvailable: 8,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.event.price).toBe(500000);

    const storedBooking = await Booking.findById(bookingId);
    expect(storedBooking).not.toBeNull();
    expect(storedBooking!.unitPrice).toBe(250000);
    expect(storedBooking!.totalPrice).toBe(500000);
  });
});
