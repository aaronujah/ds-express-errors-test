import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

async function authToken(): Promise<string> {
  const res = await request(app).post('/auth/register').send({
    email: 'bob@example.com',
    password: 'password123',
    name: 'Bob',
  });
  expect(res.status).toBe(201);
  return res.body.token as string;
}

describe('tasks + JWT + Mongoose cast/NotFound', () => {
  it('rejects missing Authorization header', async () => {
    const res = await request(app).get('/tasks');
    expect(res.status).toBe(401);
  });

  it('maps invalid JWT to 401', async () => {
    const res = await request(app).get('/tasks').set('Authorization', 'Bearer not-a-jwt');
    expect(res.status).toBe(401);
  });

  it('maps expired JWT to 401', async () => {
    const token = jwt.sign(
      { sub: '000000000000000000000001', email: 'bob@example.com' },
      process.env.JWT_SECRET as string,
      { expiresIn: -10 },
    );
    const res = await request(app).get('/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it('creates and lists tasks for the owner', async () => {
    const token = await authToken();
    const created = await request(app)
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Write review', description: 'Honest feedback' });

    expect(created.status).toBe(201);
    expect(created.body.task.title).toBe('Write review');

    const listed = await request(app).get('/tasks').set('Authorization', `Bearer ${token}`);
    expect(listed.status).toBe(200);
    expect(listed.body.tasks).toHaveLength(1);
  });

  it('maps invalid ObjectId to a client error (CastError)', async () => {
    const token = await authToken();
    const res = await request(app)
      .get('/tasks/not-an-object-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it('returns NotFound for a missing task', async () => {
    const token = await authToken();
    const res = await request(app)
      .get('/tasks/000000000000000000000099')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(String(res.body.message)).toMatch(/not found/i);
  });
});
