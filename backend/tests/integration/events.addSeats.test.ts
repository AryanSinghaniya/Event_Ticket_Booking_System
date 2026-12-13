import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app';
import { Event } from '../../src/models/Event';
import {
  createAdminUserAndToken,
  createRegularUserAndToken,
} from '../helpers/auth.helper';

describe('POST /api/events/:id/add-seats', () => {
  const sampleEventData = {
    code: 'SEATS-2026',
    name: 'Seat Expansion Event',
    venue: 'Main Arena',
    category: 'concert' as const,
    startsAt: new Date('2026-12-28T18:00:00.000Z'),
    price: 100000,
    seatsAvailable: 50,
  };

  it('increases seatsAvailable with 200 when called by an admin', async () => {
    const { token } = await createAdminUserAndToken();
    const created = await Event.create(sampleEventData);

    const res = await request(app)
      .post(`/api/events/${created._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 25 });

    expect(res.status).toBe(200);
    expect(res.body.event).toBeDefined();
    expect(res.body.event.seatsAvailable).toBe(75);

    const updated = await Event.findById(created._id);
    expect(updated).not.toBeNull();
    expect(updated!.seatsAvailable).toBe(75);
  });

  it('returns 403 when called by a normal user', async () => {
    const { token } = await createRegularUserAndToken();
    const created = await Event.create(sampleEventData);

    const res = await request(app)
      .post(`/api/events/${created._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 10 });

    expect(res.status).toBe(403);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });

    const unchanged = await Event.findById(created._id);
    expect(unchanged!.seatsAvailable).toBe(50);
  });

  it('returns 404 when the event id does not exist', async () => {
    const { token } = await createAdminUserAndToken();
    const unknownId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .post(`/api/events/${unknownId}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 10 });

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 and leaves seats unchanged for 0, -5, 2.5, "abc", or missing seats', async () => {
    const { token } = await createAdminUserAndToken();
    const created = await Event.create(sampleEventData);

    const invalidPayloads = [
      { seats: 0 },
      { seats: -5 },
      { seats: 2.5 },
      { seats: 'abc' },
      {},
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app)
        .post(`/api/events/${created._id.toString()}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: expect.any(String),
        message: expect.any(String),
      });

      const unchanged = await Event.findById(created._id);
      expect(unchanged!.seatsAvailable).toBe(50);
    }
  });
});
