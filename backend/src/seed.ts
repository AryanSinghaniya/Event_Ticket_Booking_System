import dotenv from 'dotenv';
import { connectDB, disconnectDB, ensureIndexes } from './config/db';
import { Event, EventCategory } from './models/Event';
import { User } from './models/User';
import { hashPassword } from './utils/password';

dotenv.config();

interface SeedEvent {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
}

function futureUtcDate(daysAhead: number, hourUtc: number): Date {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date;
}

function buildSampleEvents(): SeedEvent[] {
  return [
    {
      code: 'CONC-ROCK-26',
      name: 'Midnight Rock Live',
      venue: 'Palace Grounds, Bengaluru',
      category: 'concert',
      startsAt: futureUtcDate(7, 14),
      price: 249900,
      seatsAvailable: 120,
    },
    {
      code: 'CONC-JAZZ-26',
      name: 'Blue Note Jazz Evening',
      venue: 'NCPA Tata Theatre, Mumbai',
      category: 'concert',
      startsAt: futureUtcDate(14, 15),
      price: 179900,
      seatsAvailable: 60,
    },
    {
      code: 'CONC-VIP-26',
      name: 'Acoustic Unplugged Session',
      venue: 'Prithvi Studio, Mumbai',
      category: 'concert',
      startsAt: futureUtcDate(3, 13),
      price: 399900,
      seatsAvailable: 2, // Very few seats for testing sell-out behavior
    },
    {
      code: 'CONF-TS-26',
      name: 'TypeScript India Summit',
      venue: 'HICC Novotel, Hyderabad',
      category: 'conference',
      startsAt: futureUtcDate(21, 4),
      price: 499900,
      seatsAvailable: 250,
    },
    {
      code: 'CONF-OSS-26',
      name: 'Open Source Community Day',
      venue: 'NIMHANS Convention Centre, Bengaluru',
      category: 'conference',
      startsAt: futureUtcDate(10, 4),
      price: 0,
      seatsAvailable: 180,
    },
    {
      code: 'CONF-AI-26',
      name: 'Distributed Systems Conclave',
      venue: 'India Habitat Centre, New Delhi',
      category: 'conference',
      startsAt: futureUtcDate(30, 5),
      price: 349900,
      seatsAvailable: 90,
    },
    {
      code: 'SPRT-CRIC-26',
      name: 'Premier T20 Night Clash',
      venue: 'Chinnaswamy Stadium, Bengaluru',
      category: 'sports',
      startsAt: futureUtcDate(12, 14),
      price: 150000,
      seatsAvailable: 400,
    },
    {
      code: 'SPRT-FOOT-26',
      name: 'Champions League Screening & Cup',
      venue: 'Salt Lake Arena, Kolkata',
      category: 'sports',
      startsAt: futureUtcDate(18, 12),
      price: 75000,
      seatsAvailable: 150,
    },
    {
      code: 'THTR-HAM-26',
      name: 'Hamlet: Modern Adaptation',
      venue: 'Ranga Shankara, Bengaluru',
      category: 'theatre',
      startsAt: futureUtcDate(9, 13),
      price: 99900,
      seatsAvailable: 45,
    },
    {
      code: 'THTR-MUGH-26',
      name: 'The Great Stage Musical',
      venue: 'Jamshed Bhabha Theatre, Mumbai',
      category: 'theatre',
      startsAt: futureUtcDate(25, 14),
      price: 299900,
      seatsAvailable: 80,
    },
  ];
}

async function seedAdmin(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || 'Admin';

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be defined in environment');
  }

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log(`Admin already exists: ${adminEmail}`);
    return;
  }

  const passwordHash = await hashPassword(adminPassword);
  await User.create({
    name: adminName,
    email: adminEmail,
    passwordHash,
    role: 'admin',
  });
  console.log(`Created admin user: ${adminEmail}`);
}

async function seedEvents(): Promise<void> {
  const sampleEvents = buildSampleEvents();
  let insertedCount = 0;

  for (const event of sampleEvents) {
    const result = await Event.updateOne(
      { code: event.code },
      { $setOnInsert: event },
      { upsert: true }
    );
    if (result.upsertedCount > 0) {
      insertedCount += 1;
    }
  }

  console.log(`Seeded ${insertedCount} new events (${sampleEvents.length} total templates).`);
}

async function runSeed(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tickets_dev';

  try {
    await connectDB(mongoUri);
    await ensureIndexes();
    await seedAdmin();
    await seedEvents();
  } finally {
    await disconnectDB();
  }
}

void runSeed()
  .then(() => {
    console.log('Seed completed successfully');
  })
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
