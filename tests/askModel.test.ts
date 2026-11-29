import { describe, expect, it } from 'vitest';
import {
  cleanQuestion,
  MAX_HISTORY,
  MAX_QUESTION,
  MAX_TURN_TEXT,
  toHistory,
  type ChatTurn,
} from '../src/features/ask/askModel.js';

function conversation(count: number, text = 'hello'): ChatTurn[] {
  return Array.from({ length: count }, (_, i): ChatTurn => ({ role: i % 2 === 0 ? 'user' : 'assistant', text }));
}

describe('cleanQuestion', () => {
  it('trims and turns every run of white space into one space', () => {
    expect(cleanQuestion('  Is it\n\n safe   to run?  ')).toBe('Is it safe to run?');
  });

  it('returns an empty string for white space only', () => {
    expect(cleanQuestion(' \n\t ')).toBe('');
  });

  it('cuts a long question to the server limit', () => {
    expect(cleanQuestion('x'.repeat(MAX_QUESTION + 100))).toHaveLength(MAX_QUESTION);
  });
});

describe('toHistory', () => {
  it('is empty without turns', () => {
    expect(toHistory([])).toEqual([]);
  });

  it('keeps only the last turns the server accepts', () => {
    expect(toHistory(conversation(10))).toHaveLength(MAX_HISTORY);
  });

  it('cuts each turn to the server limit', () => {
    const history = toHistory(conversation(2, 'y'.repeat(MAX_TURN_TEXT + 300)));
    expect(history.map((turn) => turn.text.length)).toEqual([MAX_TURN_TEXT, MAX_TURN_TEXT]);
  });

  it('starts with a question, never with an answer', () => {
    const turns: ChatTurn[] = [
      { role: 'assistant', text: 'orphan answer' },
      { role: 'user', text: 'question' },
      { role: 'assistant', text: 'answer' },
    ];
    expect(toHistory(turns).map((turn) => turn.role)).toEqual(['user', 'assistant']);
  });

  it('is empty when there is no question at all', () => {
    expect(toHistory([{ role: 'assistant', text: 'orphan answer' }])).toEqual([]);
  });

  it('drops the source, which the server does not accept', () => {
    const turns: ChatTurn[] = [
      { role: 'user', text: 'q' },
      { role: 'assistant', text: 'a', source: 'ai' },
    ];
    expect(toHistory(turns)[1]).toEqual({ role: 'assistant', text: 'a' });
  });
});
