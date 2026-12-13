import express from 'express';
import request from 'supertest';
import { errorHandler } from '../../src/middleware/errorHandler';
import { requireAdmin } from '../../src/middleware/requireAdmin';
import { UserRole } from '../../src/models/User';

function createAdminTestApp(role?: UserRole) {
  const testApp = express();
  testApp.get(
    '/admin-only',
    (req, _res, next) => {
      if (role) {
        req.user = { id: '507f1f77bcf86cd799439011', role };
      }
      next();
    },
    requireAdmin,
    (_req, res) => {
      res.status(200).json({ ok: true });
    }
  );
  testApp.use(errorHandler);
  return testApp;
}

describe('requireAdmin middleware', () => {
  it('returns 401 when req.user is missing', async () => {
    const res = await request(createAdminTestApp()).get('/admin-only');

    expect(res.status).toBe(401);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('returns 403 when req.user has role user', async () => {
    const res = await request(createAdminTestApp('user')).get('/admin-only');

    expect(res.status).toBe(403);
    expect(res.body.error).toEqual({
      code: expect.any(String),
      message: expect.any(String),
    });
  });

  it('allows access when req.user has role admin', async () => {
    const res = await request(createAdminTestApp('admin')).get('/admin-only');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
