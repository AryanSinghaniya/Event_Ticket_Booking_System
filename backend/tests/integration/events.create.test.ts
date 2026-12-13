import request from 'supertest';
import app from '../../src/app';
import { Event } from '../../src/models/Event';
import {
  createAdminUserAndToken,
  createRegularUserAndToken,
} from '../helpers/auth.helper';

describe('POST /api/events', () => {
  const validEventPayload = {
    code: 'conf-2026',
    name: 'TypeScript Summit',
    venue: 'Bengaluru Convention Center',
    category: 'conference',
    startsAt: '2026-12-20T10:00:00.000Z',
    price: 199900,
    seatsAvailable: 150,
  };

  it('creates an event with 201 when called by an admin', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validEventPayload);

    expect(res.status).toBe(201);
    expect(res.body.event).toBeDefined();
    expect(res.body.event.code).toBe('CONF-2026');
    expect(res.body.event.name).toBe(validEventPayload.name);
    expect(res.body.event.venue).toBe(validEventPayload.venue);
    expect(res.body.event.category).toBe(validEventPayload.category);
    expect(res.body.event.startsAt).toBe(validEventPayload.startsAt);
    expect(res.body.event.price).toBe(validEventPayload.price);
    expect(res.body.event.seatsAvailable).toBe(validEventPayload.seatsAvailable);

    const saved = await Event.findOne({ code: 'CONF-2026' });
    expect(saved).not.toBeNull();
  });

  it('returns 403 when called by a normal user', async () => {
    const { token } = await createRegularUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validEventPayload);

    expect(res.status).toBe(403);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 401 when no token is provided', async () => {
    const res = await request(app)
      .post('/api/events')
      .send(validEventPayload);

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 409 with a clear error code for a duplicate event code', async () => {
    const { token } = await createAdminUserAndToken();

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validEventPayload);

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validEventPayload,
        code: 'CONF-2026',
        name: 'Duplicate Event',
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'DUPLICATE_EVENT_CODE',
      message: expect.any(String),
    });
  });

  it('returns 400 when required fields are missing', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'CONF-2026',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 for a negative price', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validEventPayload,
        price: -100,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 for negative seatsAvailable', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validEventPayload,
        seatsAvailable: -1,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 for a non-integer price', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validEventPayload,
        price: 199.5,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 for an invalid category', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validEventPayload,
        category: 'festival',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 for an invalid date', async () => {
    const { token } = await createAdminUserAndToken();

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validEventPayload,
        startsAt: 'not-a-valid-date',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });
});
