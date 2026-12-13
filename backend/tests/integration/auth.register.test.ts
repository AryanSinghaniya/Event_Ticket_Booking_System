import request from 'supertest';
import app from '../../src/app';
import { User } from '../../src/models/User';

describe('POST /api/auth/register', () => {
  const validPayload = {
    name: 'Alice',
    email: 'Alice@Example.com',
    password: 'password123',
  };

  it('registers a new user with 201 and omits passwordHash', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validPayload);

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.name).toBe('Alice');
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.role).toBe('user');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.password).toBeUndefined();

    const saved = await User.findOne({ email: 'alice@example.com' });
    expect(saved).not.toBeNull();
    expect(saved!.passwordHash).toBeDefined();
    expect(saved!.passwordHash).not.toBe(validPayload.password);
  });

  it('returns 409 when email is already registered', async () => {
    await request(app).post('/api/auth/register').send(validPayload);

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Two',
        email: 'alice@example.com',
        password: 'password123',
      });

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 for an invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice',
        email: 'not-an-email',
        password: 'password123',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 when password is under 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'short',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'alice@example.com',
        password: 'password123',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('ignores role in request body and assigns role user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'password123',
        role: 'admin',
      });

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.role).toBe('user');

    const saved = await User.findOne({ email: 'bob@example.com' });
    expect(saved).not.toBeNull();
    expect(saved!.role).toBe('user');
  });
});
