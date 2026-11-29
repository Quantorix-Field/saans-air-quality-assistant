// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { geminiConfig, DEFAULT_MODEL, DEFAULT_FALLBACKS } from '../../server/gemini.js';

describe('geminiConfig', () => {
  it('returns null when GEMINI_API_KEY is missing', () => {
    expect(geminiConfig({})).toBeNull();
  });

  it('returns null when GEMINI_API_KEY is blank after trim', () => {
    expect(geminiConfig({ GEMINI_API_KEY: '   ' })).toBeNull();
  });

  it('uses DEFAULT_MODEL when GEMINI_MODEL is invalid', () => {
    const cfg = geminiConfig({ GEMINI_API_KEY: 'key', GEMINI_MODEL: '!!invalid!!' });
    expect(cfg?.models[0]).toBe(DEFAULT_MODEL);
  });

  it('uses GEMINI_MODEL when it matches the pattern', () => {
    const cfg = geminiConfig({ GEMINI_API_KEY: 'key', GEMINI_MODEL: 'gemini-2.0-flash' });
    expect(cfg?.models[0]).toBe('gemini-2.0-flash');
  });

  it('uses DEFAULT_FALLBACKS when GEMINI_FALLBACK_MODELS is empty', () => {
    const cfg = geminiConfig({ GEMINI_API_KEY: 'key' });
    expect(cfg?.models.slice(1)).toEqual(
      DEFAULT_FALLBACKS.filter((m) => m !== DEFAULT_MODEL),
    );
  });

  it('deduplicates fallback models', () => {
    const cfg = geminiConfig({
      GEMINI_API_KEY: 'key',
      GEMINI_FALLBACK_MODELS: 'gemini-3.6-flash,gemini-3.6-flash,gemini-2.0-flash',
    });
    const fallbacks = cfg?.models.slice(1) ?? [];
    expect(fallbacks.length).toBe(new Set(fallbacks).size);
  });

  it('drops invalid fallback model ids', () => {
    const cfg = geminiConfig({
      GEMINI_API_KEY: 'key',
      GEMINI_FALLBACK_MODELS: '!!bad!!,gemini-3.6-flash',
    });
    expect(cfg?.models).not.toContain('!!bad!!');
    expect(cfg?.models).toContain('gemini-3.6-flash');
  });

  it('limits fallbacks to 3 max', () => {
    const cfg = geminiConfig({
      GEMINI_API_KEY: 'key',
      GEMINI_FALLBACK_MODELS: 'gemini-a.b-flash,gemini-b.c-flash,gemini-c.d-flash,gemini-d.e-flash',
    });
    expect((cfg?.models.length ?? 0) - 1).toBeLessThanOrEqual(3);
  });

  it('excludes primary from fallbacks', () => {
    const cfg = geminiConfig({
      GEMINI_API_KEY: 'key',
      GEMINI_MODEL: 'gemini-3.6-flash',
      GEMINI_FALLBACK_MODELS: 'gemini-3.6-flash,gemini-2.0-flash',
    });
    expect(cfg?.models.filter((m) => m === 'gemini-3.6-flash')).toHaveLength(1);
  });
});
