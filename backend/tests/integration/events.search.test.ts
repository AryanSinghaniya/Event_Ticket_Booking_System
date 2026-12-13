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

  describe('by venue query parameter', () => {
    it('returns 401 when no authentication token is provided for venue search', async () => {
      const res = await request(app).get('/api/events/search?venue=palace');

      expect(res.status).toBe(401);
      expect(res.body.error).toEqual({
        code: expect.any(String),
        message: expect.any(String),
      });
    });

    it('performs case-insensitive partial matching on venue', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'VEN-1',
          name: 'Show Alpha',
          venue: 'Palace Grounds, Bengaluru',
          category: 'concert',
          startsAt: hoursFromNow(24),
          price: 100000,
          seatsAvailable: 100,
        },
        {
          code: 'VEN-2',
          name: 'Show Beta',
          venue: 'Civic Stadium',
          category: 'sports',
          startsAt: hoursFromNow(48),
          price: 80000,
          seatsAvailable: 200,
        },
        {
          code: 'VEN-3',
          name: 'Show Gamma',
          venue: 'Grand Palace Hall',
          category: 'theatre',
          startsAt: hoursFromNow(72),
          price: 120000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search?venue=pAlAcE')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'VEN-1',
        'VEN-3',
      ]);
    });

    it('returns upcoming events only when searching by venue', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'PAST-VEN',
          name: 'Past Event',
          venue: 'Palace Grounds',
          category: 'concert',
          startsAt: hoursFromNow(-12),
          price: 50000,
          seatsAvailable: 10,
        },
        {
          code: 'FUTURE-VEN',
          name: 'Future Event',
          venue: 'Palace Grounds',
          category: 'concert',
          startsAt: hoursFromNow(12),
          price: 100000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search?venue=palace')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('FUTURE-VEN');
    });

    it('escapes regex special characters in venue query without crashing', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'HALL-EAST',
          name: 'Play One',
          venue: 'Hall (East)',
          category: 'theatre',
          startsAt: hoursFromNow(24),
          price: 100000,
          seatsAvailable: 40,
        },
        {
          code: 'HALL-WEST',
          name: 'Play Two',
          venue: 'Hall West',
          category: 'theatre',
          startsAt: hoursFromNow(36),
          price: 100000,
          seatsAvailable: 40,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .query({ venue: '(east' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('HALL-EAST');
    });
  });

  describe('by category query parameter', () => {
    it('performs exact match so category=concert returns only concerts', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'CAT-CONC',
          name: 'Rock Concert',
          venue: 'Arena',
          category: 'concert',
          startsAt: hoursFromNow(24),
          price: 100000,
          seatsAvailable: 100,
        },
        {
          code: 'CAT-CONF',
          name: 'Dev Conference',
          venue: 'Convention Hall',
          category: 'conference',
          startsAt: hoursFromNow(48),
          price: 150000,
          seatsAvailable: 100,
        },
        {
          code: 'CAT-SPRT',
          name: 'Championship Match',
          venue: 'Stadium',
          category: 'sports',
          startsAt: hoursFromNow(72),
          price: 80000,
          seatsAvailable: 200,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search?category=concert')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('CAT-CONC');
    });

    it('returns 400 VALIDATION_ERROR for an invalid category', async () => {
      const { token } = await createRegularUserAndToken();

      const res = await request(app)
        .get('/api/events/search?category=festival')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });
    });

    it('returns upcoming events only when searching by category', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'PAST-CONC',
          name: 'Past Concert',
          venue: 'Arena',
          category: 'concert',
          startsAt: hoursFromNow(-12),
          price: 50000,
          seatsAvailable: 10,
        },
        {
          code: 'FUTURE-CONC',
          name: 'Future Concert',
          venue: 'Arena',
          category: 'concert',
          startsAt: hoursFromNow(12),
          price: 100000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search?category=concert')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('FUTURE-CONC');
    });
  });

  describe('by date range (from/to) query parameters', () => {
    it('filters inclusively when both from and to are provided', async () => {
      const { token } = await createRegularUserAndToken();
      const t10 = hoursFromNow(10);
      const t20 = hoursFromNow(20);
      const t30 = hoursFromNow(30);
      const t40 = hoursFromNow(40);

      await Event.create([
        {
          code: 'RNG-10',
          name: 'Event 10h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t10,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'RNG-20',
          name: 'Event 20h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t20,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'RNG-30',
          name: 'Event 30h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t30,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'RNG-40',
          name: 'Event 40h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t40,
          price: 100000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .query({ from: t20.toISOString(), to: t30.toISOString() })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'RNG-20',
        'RNG-30',
      ]);
    });

    it('filters inclusively when only from is provided', async () => {
      const { token } = await createRegularUserAndToken();
      const t10 = hoursFromNow(10);
      const t20 = hoursFromNow(20);
      const t30 = hoursFromNow(30);

      await Event.create([
        {
          code: 'FROM-10',
          name: 'Event 10h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t10,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'FROM-20',
          name: 'Event 20h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t20,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'FROM-30',
          name: 'Event 30h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t30,
          price: 100000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .query({ from: t20.toISOString() })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'FROM-20',
        'FROM-30',
      ]);
    });

    it('filters inclusively when only to is provided', async () => {
      const { token } = await createRegularUserAndToken();
      const t10 = hoursFromNow(10);
      const t20 = hoursFromNow(20);
      const t30 = hoursFromNow(30);

      await Event.create([
        {
          code: 'TO-10',
          name: 'Event 10h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t10,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'TO-20',
          name: 'Event 20h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t20,
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'TO-30',
          name: 'Event 30h',
          venue: 'Hall',
          category: 'concert',
          startsAt: t30,
          price: 100000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .query({ to: t20.toISOString() })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'TO-10',
        'TO-20',
      ]);
    });

    it('returns 400 VALIDATION_ERROR for invalid from or to dates', async () => {
      const { token } = await createRegularUserAndToken();

      const invalidFromRes = await request(app)
        .get('/api/events/search')
        .query({ from: 'not-a-date' })
        .set('Authorization', `Bearer ${token}`);

      expect(invalidFromRes.status).toBe(400);
      expect(invalidFromRes.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });

      const invalidToRes = await request(app)
        .get('/api/events/search')
        .query({ to: 'invalid-iso' })
        .set('Authorization', `Bearer ${token}`);

      expect(invalidToRes.status).toBe(400);
      expect(invalidToRes.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });
    });

    it('returns 400 VALIDATION_ERROR when from is later than to', async () => {
      const { token } = await createRegularUserAndToken();

      const res = await request(app)
        .get('/api/events/search')
        .query({
          from: hoursFromNow(40).toISOString(),
          to: hoursFromNow(20).toISOString(),
        })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });
    });

    it('never returns past events even if the from/to range covers them', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'PAST-IN-RANGE',
          name: 'Past Event',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(-10),
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'FUTURE-IN-RANGE',
          name: 'Future Event',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(10),
          price: 100000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .query({
          from: hoursFromNow(-24).toISOString(),
          to: hoursFromNow(24).toISOString(),
        })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('FUTURE-IN-RANGE');
    });
  });

  describe('by price range (minPrice/maxPrice) query parameters', () => {
    const seedPricedEvents = () =>
      Event.create([
        {
          code: 'PRICE-500',
          name: 'Budget Show',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(10),
          price: 50000,
          seatsAvailable: 50,
        },
        {
          code: 'PRICE-1000',
          name: 'Standard Show',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(20),
          price: 100000,
          seatsAvailable: 50,
        },
        {
          code: 'PRICE-2000',
          name: 'Premium Show',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(30),
          price: 200000,
          seatsAvailable: 50,
        },
        {
          code: 'PRICE-3000',
          name: 'VIP Show',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(40),
          price: 300000,
          seatsAvailable: 50,
        },
      ]);

    it('filters inclusively when both minPrice and maxPrice are provided', async () => {
      const { token } = await createRegularUserAndToken();
      await seedPricedEvents();

      const res = await request(app)
        .get('/api/events/search')
        .query({ minPrice: '100000', maxPrice: '200000' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'PRICE-1000',
        'PRICE-2000',
      ]);
    });

    it('filters inclusively when only minPrice is provided', async () => {
      const { token } = await createRegularUserAndToken();
      await seedPricedEvents();

      const res = await request(app)
        .get('/api/events/search')
        .query({ minPrice: '200000' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'PRICE-2000',
        'PRICE-3000',
      ]);
    });

    it('filters inclusively when only maxPrice is provided', async () => {
      const { token } = await createRegularUserAndToken();
      await seedPricedEvents();

      const res = await request(app)
        .get('/api/events/search')
        .query({ maxPrice: '100000' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'PRICE-500',
        'PRICE-1000',
      ]);
    });

    it.each([
      ['non-numeric minPrice', { minPrice: 'abc' }],
      ['negative minPrice', { minPrice: '-100' }],
      ['non-integer minPrice', { minPrice: '12.5' }],
      ['non-numeric maxPrice', { maxPrice: 'xyz' }],
      ['negative maxPrice', { maxPrice: '-1' }],
    ])('returns 400 VALIDATION_ERROR for %s', async (_label, query) => {
      const { token } = await createRegularUserAndToken();

      const res = await request(app)
        .get('/api/events/search')
        .query(query)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });
    });

    it('returns 400 VALIDATION_ERROR when minPrice is greater than maxPrice', async () => {
      const { token } = await createRegularUserAndToken();

      const res = await request(app)
        .get('/api/events/search')
        .query({ minPrice: '300000', maxPrice: '100000' })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toEqual({
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      });
    });
  });

  describe('combined filters and empty query', () => {
    it('applies all filters combined using AND logic', async () => {
      const { token } = await createRegularUserAndToken();
      const from = hoursFromNow(20);
      const to = hoursFromNow(40);

      await Event.create([
        {
          code: 'MATCH',
          name: 'TypeScript Summit',
          venue: 'Palace Grounds',
          category: 'conference',
          startsAt: hoursFromNow(30),
          price: 150000,
          seatsAvailable: 50,
        },
        {
          code: 'MISS-NAME',
          name: 'Jazz Night',
          venue: 'Palace Grounds',
          category: 'conference',
          startsAt: hoursFromNow(30),
          price: 150000,
          seatsAvailable: 50,
        },
        {
          code: 'MISS-VENUE',
          name: 'TypeScript Summit',
          venue: 'Civic Arena',
          category: 'conference',
          startsAt: hoursFromNow(30),
          price: 150000,
          seatsAvailable: 50,
        },
        {
          code: 'MISS-CAT',
          name: 'TypeScript Summit',
          venue: 'Palace Grounds',
          category: 'concert',
          startsAt: hoursFromNow(30),
          price: 150000,
          seatsAvailable: 50,
        },
        {
          code: 'MISS-DATE',
          name: 'TypeScript Summit',
          venue: 'Palace Grounds',
          category: 'conference',
          startsAt: hoursFromNow(60),
          price: 150000,
          seatsAvailable: 50,
        },
        {
          code: 'MISS-PRICE',
          name: 'TypeScript Summit',
          venue: 'Palace Grounds',
          category: 'conference',
          startsAt: hoursFromNow(30),
          price: 500000,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .query({
          name: 'summit',
          venue: 'palace',
          category: 'conference',
          from: from.toISOString(),
          to: to.toISOString(),
          minPrice: '100000',
          maxPrice: '200000',
        })
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('MATCH');
    });

    it('returns all upcoming events when no filters are provided', async () => {
      const { token } = await createRegularUserAndToken();

      await Event.create([
        {
          code: 'PAST-EMPTY',
          name: 'Past Event',
          venue: 'Hall',
          category: 'concert',
          startsAt: hoursFromNow(-5),
          price: 50000,
          seatsAvailable: 10,
        },
        {
          code: 'UP-2',
          name: 'Later Event',
          venue: 'Hall B',
          category: 'theatre',
          startsAt: hoursFromNow(30),
          price: 120000,
          seatsAvailable: 20,
        },
        {
          code: 'UP-1',
          name: 'Earlier Event',
          venue: 'Hall A',
          category: 'sports',
          startsAt: hoursFromNow(10),
          price: 80000,
          seatsAvailable: 30,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.events.map((event: { code: string }) => event.code)).toEqual([
        'UP-1',
        'UP-2',
      ]);
    });
  });
});
