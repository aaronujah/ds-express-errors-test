import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

async function register(email = 'alice@example.com', password = 'password123', name = 'Alice') {
  return request(app).post('/auth/register').send({ email, password, name });
}

describe('auth + Zod + Mongoose mapping', () => {
  it('registers a user', async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('maps Zod validation failures to a client error', async () => {
    const res = await request(app).post('/auth/register').send({
      email: 'not-an-email',
      password: 'short',
      name: 'A',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
    expect(res.body).toHaveProperty('message');
    expect(String(res.body.message).toLowerCase()).toMatch(/valid/);
  });

  it('maps duplicate email to conflict', async () => {
    await register();
    const res = await register();
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('message');
  });

  it('rejects invalid credentials with Unauthorized preset', async () => {
    await register();
    const res = await request(app).post('/auth/login').send({
      email: 'alice@example.com',
      password: 'wrong-password',
    });
    expect(res.status).toBe(401);
  });

  it('logs in with valid credentials', async () => {
    await register();
    const res = await request(app).post('/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf('string');
  });
});
