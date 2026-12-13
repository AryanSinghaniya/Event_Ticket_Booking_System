import mongoose from 'mongoose';

const DEFAULT_TEST_URI = 'mongodb://127.0.0.1:27017/tickets_test';

export function getTestMongoUri(): string {
  const uri = process.env.MONGODB_URI_TEST || DEFAULT_TEST_URI;
  const dbName = new URL(uri).pathname.replace(/^\//, '');

  if (dbName !== 'tickets_test') {
    throw new Error(
      `Refusing to run tests against non-test database "${dbName}". Expected "tickets_test".`
    );
  }

  return uri;
}

export async function connectDB(uri?: string): Promise<typeof mongoose> {
  const targetUri = uri ?? process.env.MONGODB_URI;
  if (!targetUri) {
    throw new Error('MONGODB_URI is not defined');
  }

  return mongoose.connect(targetUri);
}

export async function ensureIndexes(): Promise<void> {
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.createIndexes())
  );
}

export async function clearDatabase(): Promise<void> {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
