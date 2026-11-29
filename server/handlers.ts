import { guardRequest, parseBody, loadBundle, parseAiJson, tryGemini } from './pipeline.js';
import type { Deps, Handlers } from './pipeline.js';
import { jsonResponse, errorResponse } from './http.js';
import { fetchAir, searchPlaces } from './openmeteo.js';
import { AirQuerySchema, GeocodeQuerySchema, AdviceRequestSchema, AskRequestSchema, AiAdviceSchema, AiAskSchema } from '../shared/schemas.js';
import { rulesAnswer } from '../shared/domain/advice.js';
import type { AdviceBundle } from '../shared/domain/advice.js';
import { geminiConfig } from './gemini.js';
import type { GeminiConfig } from './gemini.js';
import { ADVICE_RESPONSE_SCHEMA, ASK_RESPONSE_SCHEMA, buildAdviceSystemPrompt, buildAskSystemPrompt, toContents, adviceUserText } from './prompts.js';

export type { Deps, Handlers };

const AIR_CACHE = 'public, s-maxage=600, stale-while-revalidate=1200';
const GEOCODE_CACHE = 'public, s-maxage=3600, stale-while-revalidate=3600';

type Ctx = Pick<Deps, 'fetch' | 'now' | 'limiter' | 'limits'> & { cfg: GeminiConfig | null };

function queryParams(request: Request): Record<string, string> {
  return Object.fromEntries(new URL(request.url).searchParams.entries());
}

async function air(ctx: Ctx, request: Request): Promise<Response> {
  const guard = guardRequest(request, 'GET', ctx.limiter);
  if (guard) return guard;
  const parsed = AirQuerySchema.safeParse(queryParams(request));
  if (!parsed.success) return errorResponse(400, 'invalid_request');
  try {
    const airData = await fetchAir(parsed.data.lat, parsed.data.lon, ctx.fetch, ctx.now());
    return jsonResponse(airData, 200, { 'cache-control': AIR_CACHE });
  } catch { return errorResponse(502, 'upstream_unavailable'); }
}

async function geocode(ctx: Ctx, request: Request): Promise<Response> {
  const guard = guardRequest(request, 'GET', ctx.limiter);
  if (guard) return guard;
  const parsed = GeocodeQuerySchema.safeParse(queryParams(request));
  if (!parsed.success) return errorResponse(400, 'invalid_request');
  try {
    const results = await searchPlaces(parsed.data.q, parsed.data.all === '1', ctx.fetch);
    return jsonResponse({ results }, 200, { 'cache-control': GEOCODE_CACHE });
  } catch { return errorResponse(502, 'upstream_unavailable'); }
}

function adviceFromAi(ctx: Ctx, cfg: GeminiConfig, bundle: AdviceBundle) {
  const facts = bundle.facts;
  const parse = parseAiJson(AiAdviceSchema, (d) => [d.summary, ...d.tips].join('\n'), facts);
  const request = {
    system: buildAdviceSystemPrompt(facts),
    contents: toContents([], adviceUserText(facts.language)),
    schema: ADVICE_RESPONSE_SCHEMA,
  };
  return tryGemini({ fetch: ctx.fetch, now: ctx.now, config: cfg }, request, parse, ctx.limits);
}

async function advice(ctx: Ctx, request: Request): Promise<Response> {
  const guard = guardRequest(request, 'POST', ctx.limiter);
  if (guard) return guard;
  const body = await parseBody(request, AdviceRequestSchema);
  if (!body.ok) return body.response;
  const { lat, lon, profile: profileInput, language } = body.value;
  const loaded = await loadBundle(lat, lon, { ...profileInput, language }, ctx);
  if (!loaded.ok) return loaded.response;
  const { bundle } = loaded;
  const aiData = ctx.cfg ? await adviceFromAi(ctx, ctx.cfg, bundle) : null;
  if (aiData) return jsonResponse({ source: 'ai', language, summary: aiData.summary, tips: aiData.tips, actions: bundle.actions, aqi: bundle.aqi });
  return jsonResponse({ source: 'rules', language, summary: bundle.summary, tips: [], actions: bundle.actions, aqi: bundle.aqi });
}

function askFromAi(ctx: Ctx, cfg: GeminiConfig, bundle: AdviceBundle, contents: ReturnType<typeof toContents>) {
  const facts = bundle.facts;
  const parse = parseAiJson(AiAskSchema, (d) => d.answer, facts);
  const request = { system: buildAskSystemPrompt(facts), contents, schema: ASK_RESPONSE_SCHEMA };
  return tryGemini({ fetch: ctx.fetch, now: ctx.now, config: cfg }, request, parse, ctx.limits);
}

async function ask(ctx: Ctx, request: Request): Promise<Response> {
  const guard = guardRequest(request, 'POST', ctx.limiter);
  if (guard) return guard;
  const body = await parseBody(request, AskRequestSchema);
  if (!body.ok) return body.response;
  const { lat, lon, profile: profileInput, language, question, history } = body.value;
  const loaded = await loadBundle(lat, lon, { ...profileInput, language }, ctx);
  if (!loaded.ok) return loaded.response;
  const { bundle } = loaded;
  const contents = toContents(history, question);
  const aiData = ctx.cfg ? await askFromAi(ctx, ctx.cfg, bundle, contents) : null;
  if (aiData) return jsonResponse({ source: 'ai', language, answer: aiData.answer });
  return jsonResponse({ source: 'rules', language, answer: rulesAnswer(bundle) });
}

export function createHandlers(deps: Deps): Handlers {
  // geminiConfig is read once here so env is not accessed per-request
  const ctx: Ctx = {
    fetch: deps.fetch,
    now: deps.now,
    limiter: deps.limiter,
    limits: deps.limits,
    cfg: geminiConfig(deps.env),
  };
  return {
    air: (request) => air(ctx, request),
    geocode: (request) => geocode(ctx, request),
    advice: (request) => advice(ctx, request),
    ask: (request) => ask(ctx, request),
  };
}
