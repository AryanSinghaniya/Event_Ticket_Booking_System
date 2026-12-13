import request from 'supertest';
import app from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import { createRegularUserAndToken } from '../helpers/auth.helper';

describe('GET /api/bookings/me', () => {
  const sampleEventData = {
    code: 'ME-CONF-2026',
    name: 'Node Conf',
    venue: 'Grand Hall',
    category: 'conference' as const,
    startsAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    price: 150000,
    seatsAvailable: 100,
  };

  it('returns 401 when no authentication token is provided', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns only the logged-in user bookings and excludes other users bookings', async () => {
    const { user: userA, token: tokenA } = await createRegularUserAndToken();
    const { user: userB } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);

    const bookingA = await Booking.create({
      user: userA._id,
      event: event._id,
      tickets: 2,
      unitPrice: event.price,
      totalPrice: event.price * 2,
      status: 'confirmed',
      bookedAt: new Date(),
    });

    await Booking.create({
      user: userB._id,
      event: event._id,
      tickets: 1,
      unitPrice: event.price,
      totalPrice: event.price,
      status: 'confirmed',
      bookedAt: new Date(),
    });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0].id).toBe(bookingA._id.toString());
    expect(res.body.bookings[0].user).toBe(userA._id.toString());
  });

  it('returns bookings sorted newest first by bookedAt', async () => {
    const { user, token } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);
    const now = Date.now();

    const oldest = await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 1,
      unitPrice: event.price,
      totalPrice: event.price,
      status: 'confirmed',
      bookedAt: new Date(now - 3 * 60 * 60 * 1000),
    });

    const newest = await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 1,
      unitPrice: event.price,
      totalPrice: event.price,
      status: 'confirmed',
      bookedAt: new Date(now - 1 * 60 * 60 * 1000),
    });

    const middle = await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 1,
      unitPrice: event.price,
      totalPrice: event.price,
      status: 'confirmed',
      bookedAt: new Date(now - 2 * 60 * 60 * 1000),
    });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings.map((b: { id: string }) => b.id)).toEqual([
      newest._id.toString(),
      middle._id.toString(),
      oldest._id.toString(),
    ]);
  });

  it('populates event with id, code, name, venue, category, and startsAt', async () => {
    const { user, token } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);

    await Booking.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      unitPrice: event.price,
      totalPrice: event.price * 2,
      status: 'confirmed',
      bookedAt: new Date(),
    });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0].event).toEqual({
      id: event._id.toString(),
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: event.startsAt.toISOString(),
    });
  });

  it('returns an empty array when the user has no bookings', async () => {
    const { token } = await createRegularUserAndToken();
    const { user: otherUser } = await createRegularUserAndToken();
    const event = await Event.create(sampleEventData);

    await Booking.create({
      user: otherUser._id,
      event: event._id,
      tickets: 1,
      unitPrice: event.price,
      totalPrice: event.price,
      status: 'confirmed',
      bookedAt: new Date(),
    });

    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.bookings).toEqual([]);
  });
});
