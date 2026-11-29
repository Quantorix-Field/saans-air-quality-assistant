import type { AskResponse } from '../../shared/schemas.js';
import { AskResponseSchema } from '../../shared/schemas.js';
import type { AdviceParams } from './api.js';
import { roundCoord } from './api.js';
import { requestJson } from './apiClient.js';

export interface AskTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AskParams extends AdviceParams {
  question: string;
  history: readonly AskTurn[];
}

/** Ask a question. The server rebuilds the air facts itself, so only the place, profile and words travel. */
export async function askSaans(params: AskParams, signal?: AbortSignal): Promise<AskResponse> {
  const { place, profile, language, question, history } = params;
  const body = {
    lat: roundCoord(place.lat),
    lon: roundCoord(place.lon),
    profile,
    language,
    question,
    history,
  };
  return requestJson(
    '/api/ask',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
    AskResponseSchema,
    signal,
  );
}
