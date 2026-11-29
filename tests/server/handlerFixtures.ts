import { vi } from 'vitest';
import { createHandlers } from '../../server/handlers.js';
import { createRateLimiter } from '../../server/rateLimit.js';
import { RAW_AIR_UPSTREAM } from './fixtures.js';

const GEOCODE_RESPONSE = {
  results: [{ name: 'Delhi', latitude: 28.61, longitude: 77.21, country: 'India', admin1: 'Delhi' }],
};

export function makeHandlers(options: {
  airData?: unknown;
  geocodeData?: unknown;
  geminiData?: unknown;
  hasGeminiKey?: boolean;
  failUpstream?: boolean;
  limitOverride?: number;
} = {}) {
  const {
    airData = RAW_AIR_UPSTREAM,
    geocodeData = GEOCODE_RESPONSE,
    geminiData,
    hasGeminiKey = false,
    failUpstream = false,
    limitOverride,
  } = options;

  const mockFetch = vi.fn((url: string) => {
    if (failUpstream) return Promise.resolve(new Response('err', { status: 503 }));
    if (url.includes('generativelanguage.googleapis.com')) {
      if (!geminiData) return Promise.resolve(new Response('err', { status: 503 }));
      return Promise.resolve(
        new Response(
          JSON.stringify({
            candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(geminiData) }] } }],
          }),
          { status: 200 },
        ),
      );
    }
    if (url.includes('geocoding-api')) {
      return Promise.resolve(new Response(JSON.stringify(geocodeData), { status: 200 }));
    }
    return Promise.resolve(new Response(JSON.stringify(airData), { status: 200 }));
  });

  const env: Record<string, string | undefined> = hasGeminiKey
    ? { GEMINI_API_KEY: 'test-gemini-key' }
    : {};

  return {
    handlers: createHandlers({
      fetch: mockFetch,
      now: () => Date.parse('2026-01-15T08:00:00Z'),
      env,
      limiter: createRateLimiter({ limit: limitOverride ?? 20, windowMs: 60000 }),
      limits: { attemptMs: 5000, totalMs: 10000 },
    }),
    mockFetch,
  };
}

export function postJson(url: string, body: unknown): Request {
  return new Request(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}
