import type { AskTurn } from '../../data/askApi.js';

export const MAX_QUESTION = 400;
export const MAX_HISTORY = 6;
export const MAX_TURN_TEXT = 800;

/** A turn on screen. Answers also remember who wrote them. */
export interface ChatTurn extends AskTurn {
  source?: 'ai' | 'rules';
}

/** One line of plain text, at most MAX_QUESTION characters. */
export function cleanQuestion(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_QUESTION);
}

/** The last turns, cut to the server limits, starting with a question. */
export function toHistory(turns: readonly ChatTurn[]): AskTurn[] {
  const recent = turns
    .slice(-MAX_HISTORY)
    .map(({ role, text }) => ({ role, text: text.slice(0, MAX_TURN_TEXT) }));
  const firstQuestion = recent.findIndex((turn) => turn.role === 'user');
  return firstQuestion === -1 ? [] : recent.slice(firstQuestion);
}
