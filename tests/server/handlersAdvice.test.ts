// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { AdviceResponseSchema } from '../../shared/schemas.js';
import { RAW_AIR_UPSTREAM, makeAdviceBody } from './fixtures.js';
import { makeHandlers, postJson } from './handlerFixtures.js';

describe('advice handler', () => {
  it('returns 405 for GET', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.advice(new Request('https://saans.test/api/advice'));
    expect(res.status).toBe(405);
  });

  it('returns 415 for wrong content-type', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.advice(new Request('https://saans.test/api/advice', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{}',
    }));
    expect(res.status).toBe(415);
  });

  it('returns 413 for oversized body', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.advice(new Request('https://saans.test/api/advice', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': '9000' },
      body: '{}',
    }));
    expect(res.status).toBe(413);
  });

  it('returns 400 for bad body', async () => {
    const { handlers } = makeHandlers();
    const res = await handlers.advice(postJson('https://saans.test/api/advice', { bad: true }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when extra unknown fields are in body', async () => {
    const { handlers } = makeHandlers();
    const bodyWithExtras = Object.assign({}, makeAdviceBody(), { aqi: 999, facts: { some: 'data' } });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', bodyWithExtras));
    expect(res.status).toBe(400);
  });

  it('returns 502 on upstream air failure', async () => {
    const { handlers } = makeHandlers({ failUpstream: true });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    expect(res.status).toBe(502);
  });

  it('returns source:rules when no Gemini key', async () => {
    const { handlers } = makeHandlers({ hasGeminiKey: false });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ source: 'rules' });
    expect(AdviceResponseSchema.safeParse(body).success).toBe(true);
  });

  it('returns source:ai with valid Gemini response', async () => {
    const geminiData = { summary: 'Air is poor today.', tips: ['Wear N95 mask outside.'] };
    const { handlers } = makeHandlers({ hasGeminiKey: true, geminiData });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ source: 'ai', summary: 'Air is poor today.' });
    expect(AdviceResponseSchema.safeParse(body).success).toBe(true);
  });

  it('falls back to rules when Gemini text contains fake number (numberGuard)', async () => {
    const geminiData = { summary: 'AQI is 9999 today which is very bad.', tips: [] };
    const { handlers } = makeHandlers({ hasGeminiKey: true, geminiData });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    const body = await res.json();
    expect(body).toMatchObject({ source: 'rules' });
  });

  it('falls back to rules when Gemini returns invalid JSON', async () => {
    const { handlers, mockFetch } = makeHandlers({ hasGeminiKey: true });
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('generativelanguage')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'not json!!!' }] } }],
            }),
            { status: 200 },
          ),
        );
      }
      return Promise.resolve(new Response(JSON.stringify(RAW_AIR_UPSTREAM), { status: 200 }));
    });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    const body = await res.json();
    expect(body).toMatchObject({ source: 'rules' });
  });

  it('falls back to rules when Gemini output fails schema validation', async () => {
    const geminiData = { not_a_summary: 'oops', tips: 'not an array' };
    const { handlers } = makeHandlers({ hasGeminiKey: true, geminiData });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    const body = await res.json();
    expect(body).toMatchObject({ source: 'rules' });
  });

  it('falls back to rules when all Gemini calls fail', async () => {
    const { handlers } = makeHandlers({ hasGeminiKey: true, geminiData: undefined });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    const body = await res.json();
    expect(body).toMatchObject({ source: 'rules' });
  });

  it('returns language:hi for Hindi request', async () => {
    const { handlers } = makeHandlers({ hasGeminiKey: false });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody({ language: 'hi' })));
    const body = await res.json();
    expect(body).toMatchObject({ language: 'hi' });
  });

  it('Gemini request body contains facts but NOT raw lat/lon', async () => {
    const { handlers, mockFetch } = makeHandlers({ hasGeminiKey: true, geminiData: { summary: 'ok', tips: [] } });
    await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));

    type CallArgs = [string, (RequestInit & { body?: string }) | undefined];
    const geminiCall = (mockFetch.mock.calls as unknown as CallArgs[]).find(([url]) =>
      url.includes('generativelanguage'),
    );
    expect(geminiCall).toBeDefined();
    const bodyStr = geminiCall?.[1]?.body ?? '';
    expect(bodyStr).toContain('airQualityIndex');
    expect(bodyStr).not.toContain('"lat"');
    expect(bodyStr).not.toContain('"lon"');
  });

  it('response body never contains the API key', async () => {
    const geminiData = { summary: 'Air is poor.', tips: [] };
    const { handlers } = makeHandlers({ hasGeminiKey: true, geminiData });
    const res = await handlers.advice(postJson('https://saans.test/api/advice', makeAdviceBody()));
    const text = await res.text();
    expect(text).not.toContain('test-gemini-key');
  });
});
