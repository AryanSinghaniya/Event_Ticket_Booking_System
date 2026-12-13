import request from 'supertest';
import app from '../../src/app';
import { Event } from '../../src/models/Event';
import { createRegularUserAndToken } from '../helpers/auth.helper';

describe('GET /api/events', () => {
  const now = Date.now();
  const hoursFromNow = (hours: number) => new Date(now + hours * 60 * 60 * 1000);

  it('returns 401 when no authentication token is provided', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns only events with startsAt in the future', async () => {
    const { token } = await createRegularUserAndToken();

    await Event.create([
      {
        code: 'PAST-1',
        name: 'Past Concert',
        venue: 'Old Hall',
        category: 'concert',
        startsAt: hoursFromNow(-24),
        price: 50000,
        seatsAvailable: 20,
      },
      {
        code: 'FUTURE-1',
        name: 'Upcoming Concert',
        venue: 'New Arena',
        category: 'concert',
        startsAt: hoursFromNow(24),
        price: 75000,
        seatsAvailable: 100,
      },
    ]);

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.events)).toBe(true);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0].code).toBe('FUTURE-1');
  });

  it('returns upcoming events sorted by startsAt ascending', async () => {
    const { token } = await createRegularUserAndToken();

    await Event.create([
      {
        code: 'LATEST',
        name: 'Latest Event',
        venue: 'Hall C',
        category: 'theatre',
        startsAt: hoursFromNow(72),
        price: 120000,
        seatsAvailable: 50,
      },
      {
        code: 'SOONEST',
        name: 'Soonest Event',
        venue: 'Hall A',
        category: 'sports',
        startsAt: hoursFromNow(12),
        price: 80000,
        seatsAvailable: 50,
      },
      {
        code: 'MIDDLE',
        name: 'Middle Event',
        venue: 'Hall B',
        category: 'conference',
        startsAt: hoursFromNow(36),
        price: 100000,
        seatsAvailable: 50,
      },
    ]);

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
      'SOONEST',
      'MIDDLE',
      'LATEST',
    ]);
  });
});
