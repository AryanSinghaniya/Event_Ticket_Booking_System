import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app';
import { Event } from '../../src/models/Event';
import {
  createAdminUserAndToken,
  createRegularUserAndToken,
} from '../helpers/auth.helper';

describe('PUT /api/events/:id', () => {
  const baseEventData = {
    code: 'CONF-2026',
    name: 'Original Conference',
    venue: 'Hall A',
    category: 'conference' as const,
    startsAt: new Date('2026-12-20T10:00:00.000Z'),
    price: 100000,
    seatsAvailable: 100,
  };

  it('updates an event with 200 when called by an admin', async () => {
    const { token } = await createAdminUserAndToken();
    const created = await Event.create(baseEventData);

    const updatedPayload = {
      code: 'CONF-2026-V2',
      name: 'Updated Conference',
      venue: 'Grand Hall',
      category: 'conference',
      startsAt: '2026-12-25T12:00:00.000Z',
      price: 150000,
      seatsAvailable: 80,
    };

    const res = await request(app)
      .put(`/api/events/${created._id.toString()}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPayload);

    expect(res.status).toBe(200);
    expect(res.body.event).toBeDefined();
    expect(res.body.event.code).toBe('CONF-2026-V2');
    expect(res.body.event.name).toBe('Updated Conference');
    expect(res.body.event.venue).toBe('Grand Hall');
    expect(res.body.event.price).toBe(150000);
    expect(res.body.event.seatsAvailable).toBe(80);
    expect(res.body.event.startsAt).toBe('2026-12-25T12:00:00.000Z');
  });

  it('returns 403 when called by a normal user', async () => {
    const { token } = await createRegularUserAndToken();
    const created = await Event.create(baseEventData);

    const res = await request(app)
      .put(`/api/events/${created._id.toString()}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        name: 'Hijacked',
      });

    expect(res.status).toBe(403);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 404 when the event id does not exist', async () => {
    const { token } = await createAdminUserAndToken();
    const unknownId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .put(`/api/events/${unknownId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        name: 'Missing Event',
      });

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 when the event id format is invalid', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .put('/api/events/not-a-valid-object-id')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 409 when changing code to another event code', async () => {
    const { token } = await createAdminUserAndToken();
    await Event.create(baseEventData);
    const secondEvent = await Event.create({
      ...baseEventData,
      code: 'OTHER-2026',
      name: 'Other Event',
    });

    const res = await request(app)
      .put(`/api/events/${secondEvent._id.toString()}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        code: 'conf-2026',
        name: 'Conflicting Update',
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'DUPLICATE_EVENT_CODE',
      message: expect.any(String),
    });
  });

  it('allows keeping the event own code during update', async () => {
    const { token } = await createAdminUserAndToken();
    const created = await Event.create(baseEventData);

    const res = await request(app)
      .put(`/api/events/${created._id.toString()}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        code: 'conf-2026',
        name: 'Same Code New Name',
      });

    expect(res.status).toBe(200);
    expect(res.body.event.code).toBe('CONF-2026');
    expect(res.body.event.name).toBe('Same Code New Name');
  });

  it('returns 400 when update payload contains invalid values', async () => {
    const { token } = await createAdminUserAndToken();
    const created = await Event.create(baseEventData);

    const invalidPayloads = [
      {
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        price: -50,
      },
      {
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        seatsAvailable: -1,
      },
      {
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        price: 19.99,
      },
      {
        ...baseEventData,
        startsAt: baseEventData.startsAt.toISOString(),
        category: 'invalid-category',
      },
      {
        ...baseEventData,
        startsAt: 'not-a-date',
      },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app)
        .put(`/api/events/${created._id.toString()}`)
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: expect.any(String),
        message: expect.any(String),
      });
    }
  });
});
