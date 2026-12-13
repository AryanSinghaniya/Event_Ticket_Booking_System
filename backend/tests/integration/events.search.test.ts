import request from 'supertest';
import app from '../../src/app';
import { Event } from '../../src/models/Event';
import { createRegularUserAndToken } from '../helpers/auth.helper';

describe('GET /api/events/search', () => {
  const now = Date.now();
  const hoursFromNow = (hours: number) => new Date(now + hours * 60 * 60 * 1000);

  it('returns 401 when no authentication token is provided', async () => {
    const res = await request(app).get('/api/events/search?name=rock');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('performs case-insensitive partial matching on event names', async () => {
    const { token } = await createRegularUserAndToken();

    await Event.create([
      {
        code: 'ROCK-1',
        name: 'Rock Festival 2026',
        venue: 'Arena A',
        category: 'concert',
        startsAt: hoursFromNow(24),
        price: 150000,
        seatsAvailable: 100,
      },
      {
        code: 'JAZZ-1',
        name: 'Jazz Night',
        venue: 'Club B',
        category: 'concert',
        startsAt: hoursFromNow(48),
        price: 90000,
        seatsAvailable: 60,
      },
      {
        code: 'ROCK-2',
        name: 'Indie Rock Live',
        venue: 'Stage C',
        category: 'concert',
        startsAt: hoursFromNow(72),
        price: 120000,
        seatsAvailable: 80,
      },
    ]);

    const res = await request(app)
      .get('/api/events/search?name=rOcK')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.events)).toBe(true);
    expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
      'ROCK-1',
      'ROCK-2',
    ]);
  });

  it('returns upcoming events only', async () => {
    const { token } = await createRegularUserAndToken();

    await Event.create([
      {
        code: 'PAST-ROCK',
        name: 'Past Rock Show',
        venue: 'Old Venue',
        category: 'concert',
        startsAt: hoursFromNow(-12),
        price: 50000,
        seatsAvailable: 10,
      },
      {
        code: 'FUTURE-ROCK',
        name: 'Future Rock Show',
        venue: 'New Venue',
        category: 'concert',
        startsAt: hoursFromNow(12),
        price: 100000,
        seatsAvailable: 50,
      },
    ]);

    const res = await request(app)
      .get('/api/events/search?name=rock')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0].code).toBe('FUTURE-ROCK');
  });

  it('escapes regex special characters in the search query without crashing', async () => {
    const { token } = await createRegularUserAndToken();

    await Event.create([
      {
        code: 'SYMPH-LIVE',
        name: 'Symphony (Live)',
        venue: 'Opera House',
        category: 'theatre',
        startsAt: hoursFromNow(24),
        price: 200000,
        seatsAvailable: 40,
      },
      {
        code: 'SYMPH-ACOUSTIC',
        name: 'Symphony Acoustic',
        venue: 'Studio Hall',
        category: 'theatre',
        startsAt: hoursFromNow(36),
        price: 150000,
        seatsAvailable: 40,
      },
    ]);

    const res = await request(app)
      .get('/api/events/search')
      .query({ name: '(live' })
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(1);
    expect(res.body.events[0].code).toBe('SYMPH-LIVE');
  });
});
