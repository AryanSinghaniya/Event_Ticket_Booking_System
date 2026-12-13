import request from 'supertest';
import app from '../../src/app';

describe('POST /api/auth/login', () => {
  const registeredUser = {
    name: 'Alice',
    email: 'alice@example.com',
    password: 'password123',
  };

  async function seedUser() {
    await request(app).post('/api/auth/register').send(registeredUser);
  }

  it('returns 200 with a JWT token and sanitized user for valid credentials', async () => {
    await seedUser();

    const res = await request(app).post('/api/auth/login').send({
      email: registeredUser.email,
      password: registeredUser.password,
    });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(registeredUser.email);
    expect(res.body.user.name).toBe(registeredUser.name);
    expect(res.body.user.role).toBe('user');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it('returns 401 when the password is wrong', async () => {
    await seedUser();

    const res = await request(app).post('/api/auth/login').send({
      email: registeredUser.email,
      password: 'wrong-password',
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 401 for an unknown email with the exact same message as wrong password', async () => {
    await seedUser();

    const wrongPasswordRes = await request(app).post('/api/auth/login').send({
      email: registeredUser.email,
      password: 'wrong-password',
    });

    const unknownEmailRes = await request(app).post('/api/auth/login').send({
      email: 'unknown@example.com',
      password: 'password123',
    });

    expect(unknownEmailRes.status).toBe(401);
    expect(unknownEmailRes.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
    expect(unknownEmailRes.body.error.message).toBe(wrongPasswordRes.body.error.message);
  });

  it('returns 400 when required fields are missing', async () => {
    const missingPasswordRes = await request(app).post('/api/auth/login').send({
      email: registeredUser.email,
    });
    expect(missingPasswordRes.status).toBe(400);
    expect(missingPasswordRes.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });

    const missingEmailRes = await request(app).post('/api/auth/login').send({
      password: registeredUser.password,
    });
    expect(missingEmailRes.status).toBe(400);
    expect(missingEmailRes.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });
});
