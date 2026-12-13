import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app';
import { Booking } from '../../src/models/Booking';
import { Event } from '../../src/models/Event';
import {
  createAdminUserAndToken,
  createRegularUserAndToken,
} from '../helpers/auth.helper';

describe('DELETE /api/events/:id', () => {
  const sampleEventData = {
    code: 'DEL-2026',
    name: 'Deletable Event',
    venue: 'Main Hall',
    category: 'concert' as const,
    startsAt: new Date('2026-12-28T18:00:00.000Z'),
    price: 120000,
    seatsAvailable: 100,
  };

  it('deletes an event with 204 when called by an admin', async () => {
    const { token } = await createAdminUserAndToken();
    const created = await Event.create(sampleEventData);

    const res = await request(app)
      .delete(`/api/events/${created._id.toString()}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);

    const inDb = await Event.findById(created._id);
    expect(inDb).toBeNull();
  });

  it('returns 403 when called by a normal user', async () => {
    const { token } = await createRegularUserAndToken();
    const created = await Event.create(sampleEventData);

    const res = await request(app)
      .delete(`/api/events/${created._id.toString()}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });

    const inDb = await Event.findById(created._id);
    expect(inDb).not.toBeNull();
  });

  it('returns 404 when the event id does not exist', async () => {
    const { token } = await createAdminUserAndToken();
    const unknownId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .delete(`/api/events/${unknownId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 409 and does not delete an event with existing bookings', async () => {
    const { token: adminToken } = await createAdminUserAndToken();
    const { user } = await createRegularUserAndToken();
    const created = await Event.create(sampleEventData);

    await Booking.create({
      user: user._id,
      event: created._id,
      tickets: 2,
      unitPrice: created.price,
      totalPrice: created.price * 2,
      status: 'confirmed',
      bookedAt: new Date(),
    });

    const res = await request(app)
      .delete(`/api/events/${created._id.toString()}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });

    const inDb = await Event.findById(created._id);
    expect(inDb).not.toBeNull();
  });
});
