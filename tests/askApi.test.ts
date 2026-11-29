import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Place, ProfileInput } from '../shared/schemas.js';
import { clearApiCache } from '../src/data/apiClient.js';
import { askSaans, type AskParams } from '../src/data/askApi.js';

const PLACE: Place = { name: 'Delhi', region: 'Delhi', country: 'India', lat: 28.61399, lon: 77.20901 };

const PROFILE: ProfileInput = {
  ageGroup: 'adult',
  conditions: [],
  commuteMode: 'metro',
  hasPurifier: false,
  hasN95: true,
  outdoorHours: { start: 5, end: 21 },
};

const PARAMS: AskParams = {
  place: PLACE,
  profile: PROFILE,
  language: 'en',
  question: 'Is it safe to run?',
  history: [{ role: 'user', text: 'Hi' }],
};

function reply(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('askSaans', () => {
  beforeEach(() => {
    clearApiCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    clearApiCache();
  });

  it('posts the rounded place, profile, language, question and history', async () => {
    const spy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(reply({ source: 'ai', language: 'en', answer: 'Go early.' }));
    const result = await askSaans(PARAMS);
    expect(result).toEqual({ source: 'ai', language: 'en', answer: 'Go early.' });
    const [url, init] = spy.mock.calls[0] ?? [];
    expect(url).toBe('/api/ask');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({
      lat: 28.61,
      lon: 77.21,
      profile: PROFILE,
      language: 'en',
      question: 'Is it safe to run?',
      history: [{ role: 'user', text: 'Hi' }],
    });
  });

  it('reports a rate limit', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ error: 'slow down' }, 429));
    await expect(askSaans(PARAMS)).rejects.toMatchObject({ kind: 'rate_limited' });
  });

  it('reports a server error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ error: 'down' }, 500));
    await expect(askSaans(PARAMS)).rejects.toMatchObject({ kind: 'server' });
  });

  it('rejects an answer that does not match the schema', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(reply({ source: 'ai', language: 'en' }));
    await expect(askSaans(PARAMS)).rejects.toMatchObject({ kind: 'invalid' });
  });
});
