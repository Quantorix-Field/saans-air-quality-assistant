import { z } from 'zod';
import type { FetchLike } from './openmeteo.js';

export const DEFAULT_MODEL = 'gemini-3.8-flash';
export const DEFAULT_FALLBACKS = ['gemini-3.6-flash'];
export const ATTEMPT_TIMEOUT_MS = 22000;
export const TOTAL_BUDGET_MS = 50000;
export const MIN_ATTEMPT_MS = 2000;
export const MODEL_ID_PATTERN = /^[a-z][a-z0-9.-]{2,59}$/;

export type GeminiConfig = { key: string; models: string[] };

export function geminiConfig(env: Readonly<Record<string, string | undefined>>): GeminiConfig | null {
  const key = (env['GEMINI_API_KEY'] ?? '').trim();
  if (!key) return null;

  const rawPrimary = (env['GEMINI_MODEL'] ?? '').trim();
  const primary = MODEL_ID_PATTERN.test(rawPrimary) ? rawPrimary : DEFAULT_MODEL;

  const rawFallbacks = (env['GEMINI_FALLBACK_MODELS'] ?? '').trim();
  let fallbackCandidates: string[];
  if (rawFallbacks) {
    fallbackCandidates = rawFallbacks
      .split(',')
      .map((s) => s.trim())
      .filter((s) => MODEL_ID_PATTERN.test(s));
  } else {
    fallbackCandidates = [...DEFAULT_FALLBACKS];
  }

  const seen = new Set<string>([primary]);
  const fallbacks: string[] = [];
  for (const candidate of fallbackCandidates) {
    if (!seen.has(candidate) && fallbacks.length < 3) {
      seen.add(candidate);
      fallbacks.push(candidate);
    }
  }

  return { key, models: [primary, ...fallbacks] };
}

const GeminiResponseSchema = z.object({
  promptFeedback: z.object({ blockReason: z.string() }).optional(),
  candidates: z
    .array(
      z.object({
        finishReason: z.string(),
        content: z.object({
          parts: z.array(z.object({ text: z.string().optional(), thought: z.boolean().optional() })),
        }),
      }),
    )
    .min(1),
});

type GeminiResponse = z.infer<typeof GeminiResponseSchema>;
type Deps = { fetch: FetchLike; now: () => number; config: GeminiConfig };
type RequestPayload = {
  system: string;
  contents: Array<{ role: string; parts: Array<{ text: string }> }>;
  schema: unknown;
};
type Limits = { attemptMs?: number; totalMs?: number };

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';

/** The visible answer text, or null if the reply was blocked, cut short or empty. */
function answerText(data: GeminiResponse): string | null {
  if (data.promptFeedback?.blockReason) return null;
  const candidate = data.candidates[0];
  if (!candidate || candidate.finishReason !== 'STOP') return null;
  const text = candidate.content.parts
    .filter((p) => p.thought !== true)
    .map((p) => p.text ?? '')
    .join('');
  return text || null;
}

async function callModel(
  deps: Deps,
  model: string,
  request: RequestPayload,
  timeoutMs: number,
): Promise<string | null> {
  const response = await deps.fetch(`${API_BASE}${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'content-type': 'application/json', 'x-goog-api-key': deps.config.key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: request.system }] },
      contents: request.contents,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: request.schema,
        maxOutputTokens: 4096,
      },
    }),
  });
  if (!response.ok) {
    console.warn(`gemini ${model} http ${String(response.status)}`);
    return null;
  }
  const parsed = GeminiResponseSchema.safeParse((await response.json()) as unknown);
  if (!parsed.success) {
    console.warn(`gemini ${model} unexpected response shape`);
    return null;
  }
  const text = answerText(parsed.data);
  if (text === null) {
    console.warn(`gemini ${model} no usable text, finish ${String(parsed.data.candidates[0]?.finishReason)}`);
  }
  return text;
}

export async function generateStructured<T>(
  deps: Deps,
  request: RequestPayload,
  parse: (text: string) => T | null,
  limits?: Limits,
): Promise<{ value: T; model: string } | null> {
  const deadline = deps.now() + (limits?.totalMs ?? TOTAL_BUDGET_MS);
  const attemptMs = limits?.attemptMs ?? ATTEMPT_TIMEOUT_MS;

  for (const model of deps.config.models) {
    const remaining = deadline - deps.now();
    if (remaining < MIN_ATTEMPT_MS) break;
    try {
      const text = await callModel(deps, model, request, Math.min(attemptMs, remaining));
      const value = text === null ? null : parse(text);
      if (value !== null) return { value, model };
      if (text !== null) console.warn(`gemini ${model} answer rejected by the checks`);
    } catch {
      console.warn(`gemini ${model} request failed or timed out`);
    }
  }

  return null;
}
