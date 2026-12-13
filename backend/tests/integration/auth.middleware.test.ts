import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../../src/app';
import { authenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';

function createProtectedTestApp() {
  const testApp = express();
  testApp.get('/protected', authenticate, (req, res) => {
    res.status(200).json({ user: req.user });
  });
  testApp.use(errorHandler);
  return testApp;
}

describe('authenticate middleware', () => {
  const protectedApp = createProtectedTestApp();

  it('returns 401 when no Authorization header is provided', async () => {
    const res = await request(protectedApp).get('/protected');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 401 for malformed Authorization headers', async () => {
    const malformedHeaders = ['Token some-token', 'Bearer', 'Bearer   ', 'just-a-token'];

    for (const header of malformedHeaders) {
      const res = await request(protectedApp)
        .get('/protected')
        .set('Authorization', header);

      expect(res.status).toBe(401);
      expect(res.body.error).toEqual({
        code: expect.any(String),
        message: expect.any(String),
      });
    }
  });

  it('returns 401 for an invalid token', async () => {
    const res = await request(protectedApp)
      .get('/protected')
      .set('Authorization', 'Bearer not.a.valid.jwt');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 401 for an expired token', async () => {
    const secret = process.env.JWT_SECRET || 'dev-secret-change-me';
    const expiredToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439011', role: 'user' },
      secret,
      { expiresIn: -10 }
    );

    const res = await request(protectedApp)
      .get('/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('sets req.user with id and role for a valid token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    });

    const { token, user } = loginRes.body;

    const res = await request(protectedApp)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      id: user.id,
      role: 'user',
    });
  });
});
