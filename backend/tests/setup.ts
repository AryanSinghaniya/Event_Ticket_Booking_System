import dotenv from 'dotenv';
import {
  clearDatabase,
  connectDB,
  disconnectDB,
  ensureIndexes,
  getTestMongoUri,
} from '../src/config/db';
// Import models so Mongoose registers schemas before building indexes
import '../src/models/User';
import '../src/models/Event';
import '../src/models/Booking';

dotenv.config();

beforeAll(async () => {
  await connectDB(getTestMongoUri());
  await ensureIndexes();
}, 15000);

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await disconnectDB();
});
