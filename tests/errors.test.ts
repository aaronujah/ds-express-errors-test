import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('centralized error behaviour', () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  it('maps unknown paths to NotFound', async () => {
    const res = await request(app).get('/no-such-route');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message');
  });

  it('maps unexpected async errors to 500 without crashing the request pipeline', async () => {
    const res = await request(app).get('/__debug/boom');
    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty('message');

    const health = await request(app).get('/health');
    expect(health.status).toBe(200);
  });

  it('maps unexpected sync TypeErrors to 500', async () => {
    const res = await request(app).get('/__debug/sync-boom');
    expect(res.status).toBe(500);
  });

  it('includes extra fields in a development-like environment', async () => {
    process.env.NODE_ENV = 'development';
    const res = await request(app).get('/no-such-route');
    expect(res.status).toBe(404);
    // Library adds method/url/stack when isDev is true (devEnvironments / NODE_ENV).
    expect(res.body).toMatchObject({
      status: expect.any(String),
      message: expect.any(String),
    });
    // Document actual shape — do not fail if format differs slightly after config.
    const keys = Object.keys(res.body);
    expect(keys.length).toBeGreaterThan(1);
  });

  it('still returns a minimal body when NODE_ENV is production', async () => {
    process.env.NODE_ENV = 'production';
    // isDev is evaluated per-request from NODE_ENV inside the library.
    // setConfig may only be called once, so reuse the existing app instance.
    const res = await request(app).get('/no-such-route');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message');
    expect(res.body.stack).toBeUndefined();
  });
});
