// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { AirResponseSchema, GeocodeResponseSchema } from '../../shared/schemas.js';
import { makeHandlers } from './handlerFixtures.js';

describe('air handler', () => {
  it('returns 405 for POST', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.air(new Request('https://saans.test/api/air?lat=28.61&lon=77.21', { method: 'POST' }));
    expect(res.status).toBe(405);
  });

  it('returns 400 for bad query params', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.air(new Request('https://saans.test/api/air?lat=abc&lon=77.21'));
    expect(res.status).toBe(400);
  });

  it('returns 502 on upstream failure', async () => {
    const { handlers } = makeHandlers({ failUpstream: true });
    const res = await handlers.air(new Request('https://saans.test/api/air?lat=28.61&lon=77.21'));
    expect(res.status).toBe(502);
  });

  it('returns 200 with caching headers and valid AirResponse on success', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.air(new Request('https://saans.test/api/air?lat=28.61&lon=77.21'));
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('s-maxage=600');
    const body = await res.json();
    expect(AirResponseSchema.safeParse(body).success).toBe(true);
  });

  it('returns 429 on the 21st request from one IP', async () => {
    const { handlers } = makeHandlers({ limitOverride: 20 });
    for (let i = 0; i < 20; i++) {
      await handlers.air(new Request('https://saans.test/api/air?lat=28.61&lon=77.21', {
        headers: { 'x-forwarded-for': '1.2.3.4' },
      }));
    }
    const res = await handlers.air(new Request('https://saans.test/api/air?lat=28.61&lon=77.21', {
      headers: { 'x-forwarded-for': '1.2.3.4' },
    }));
    expect(res.status).toBe(429);
  });
});

describe('geocode handler', () => {
  it('returns 405 for POST', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.geocode(new Request('https://saans.test/api/geocode?q=Delhi', { method: 'POST' }));
    expect(res.status).toBe(405);
  });

  it('returns 400 for missing q param', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.geocode(new Request('https://saans.test/api/geocode'));
    expect(res.status).toBe(400);
  });

  it('returns 200 with caching headers and valid GeocodeResponse on success', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.geocode(new Request('https://saans.test/api/geocode?q=Delhi'));
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('s-maxage=3600');
    const body = await res.json();
    expect(GeocodeResponseSchema.safeParse(body).success).toBe(true);
  });

  it('returns 502 on upstream failure', async () => {
    const { handlers } = makeHandlers({ failUpstream: true });
    const res = await handlers.geocode(new Request('https://saans.test/api/geocode?q=Delhi'));
    expect(res.status).toBe(502);
  });
});
