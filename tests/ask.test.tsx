import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { AskResponse } from '../shared/schemas.js';
import { App } from '../src/app/App.js';
import { AppStateProvider } from '../src/app/AppState.js';
import { ApiError } from '../src/data/apiClient.js';
import type { ApiErrorKind } from '../src/data/apiClient.js';
import * as askApi from '../src/data/askApi.js';
import { Ask } from '../src/features/ask/Ask.js';
import { I18nProvider, translate } from '../src/i18n/index.js';
import type { MessageKey } from '../src/i18n/index.js';
import { cleanupTodayEnv, DELHI, PROFILE, resetTodayEnv } from './todayFixtures.js';

const AI_ANSWER: AskResponse = { source: 'ai', language: 'en', answer: 'Mornings are cleaner for a run.' };
const RULES_ANSWER: AskResponse = { source: 'rules', language: 'en', answer: 'Choose the cleanest window.' };
const HI_ANSWER: AskResponse = { source: 'rules', language: 'hi', answer: 'सबसे साफ़ समय चुनें।' };

function seed(): void {
  localStorage.setItem('saans:place', JSON.stringify(DELHI));
  localStorage.setItem('saans:profile', JSON.stringify(PROFILE));
}

function renderAsk(language: 'en' | 'hi' = 'en', saved = true) {
  if (saved) seed();
  return render(
    <MemoryRouter>
      <AppStateProvider>
        <I18nProvider language={language}>
          <Ask />
        </I18nProvider>
      </AppStateProvider>
    </MemoryRouter>,
  );
}

function box() {
  return screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Your question' });
}

function send(question: string, button = 'Ask', label = 'Your question'): void {
  fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value: question } });
  fireEvent.click(screen.getByRole('button', { name: button }));
}

async function settle(): Promise<void> {
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
}

describe('Ask Saans page', () => {
  beforeEach(resetTodayEnv);
  afterEach(cleanupTodayEnv);

  it('starts empty with the send button disabled until there is text', () => {
    renderAsk();
    expect(screen.getByRole('heading', { level: 1, name: 'Ask Saans' })).toBeDefined();
    expect(screen.getByText(/Ask a question about the air in Delhi\./)).toBeDefined();
    expect(screen.getByText('No questions yet. Pick one above or type your own.')).toBeDefined();
    expect(box().getAttribute('maxlength')).toBe('400');
    expect(box().getAttribute('aria-describedby')).toBe('ask-hint');
    const button = screen.getByRole('button', { name: 'Ask' });
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.change(box(), { target: { value: '   ' } });
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.change(box(), { target: { value: 'Is it safe?' } });
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  it('shows the AI answer with its label and clears the box', async () => {
    const spy = vi.spyOn(askApi, 'askSaans').mockResolvedValue(AI_ANSWER);
    renderAsk();
    send('  Is it safe   to run? ');
    await screen.findByText(AI_ANSWER.answer);
    await settle();
    const log = screen.getByRole('log');
    expect(within(log).getByText('You')).toBeDefined();
    expect(within(log).getByText('Saans (AI answer)')).toBeDefined();
    expect(within(log).getByText('Is it safe to run?')).toBeDefined();
    expect(box().value).toBe('');
    expect(screen.queryByText('No questions yet. Pick one above or type your own.')).toBeNull();
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ question: 'Is it safe to run?', language: 'en', history: [] }),
      expect.any(AbortSignal),
    );
  });

  it('labels a rule-based answer', async () => {
    vi.spyOn(askApi, 'askSaans').mockResolvedValue(RULES_ANSWER);
    renderAsk();
    send('Do I need a mask?');
    await screen.findByText(RULES_ANSWER.answer);
    expect(screen.getByText('Saans (rule-based answer)')).toBeDefined();
    expect(screen.queryByText('Saans (AI answer)')).toBeNull();
  });

  it('sends the earlier turns with the next question', async () => {
    const spy = vi.spyOn(askApi, 'askSaans').mockResolvedValueOnce(AI_ANSWER).mockResolvedValueOnce(RULES_ANSWER);
    renderAsk();
    send('First');
    await screen.findByText(AI_ANSWER.answer);
    await settle();
    send('Second');
    await screen.findByText(RULES_ANSWER.answer);
    expect(spy.mock.calls[1]?.[0].history).toEqual([
      { role: 'user', text: 'First' },
      { role: 'assistant', text: AI_ANSWER.answer },
    ]);
    expect(within(screen.getByRole('log')).getAllByText('You')).toHaveLength(2);
  });

  it('sends a suggested question when it is tapped', async () => {
    const spy = vi.spyOn(askApi, 'askSaans').mockResolvedValue(AI_ANSWER);
    renderAsk();
    fireEvent.click(screen.getByRole('button', { name: 'Is it a good time for a run today?' }));
    await screen.findByText(AI_ANSWER.answer);
    expect(spy.mock.calls[0]?.[0].question).toBe('Is it a good time for a run today?');
  });

  it('shows the pending question, disables the buttons and aborts on unmount', () => {
    const captured: { signal?: AbortSignal } = {};
    vi.spyOn(askApi, 'askSaans').mockImplementation((_params, signal) => {
      captured.signal = signal;
      return new Promise<AskResponse>(() => {});
    });
    const { unmount } = renderAsk();
    send('Is it safe?');
    expect(screen.getByRole('status').textContent).toBe('Saans is thinking…');
    expect(within(screen.getByRole('log')).getByText('Is it safe?')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Ask' }).hasAttribute('disabled')).toBe(true);
    const suggestion = screen.getByRole('button', { name: 'Do I need a mask for my commute?' });
    expect(suggestion.hasAttribute('disabled')).toBe(true);
    expect(captured.signal?.aborted).toBe(false);
    unmount();
    expect(captured.signal?.aborted).toBe(true);
  });

  it.each<{ kind: ApiErrorKind; key: MessageKey }>([
    { kind: 'network', key: 'error.network' },
    { kind: 'rate_limited', key: 'error.rateLimited' },
    { kind: 'server', key: 'error.server' },
    { kind: 'invalid', key: 'error.invalid' },
  ])('shows an alert with Retry for a $kind error', async ({ kind, key }) => {
    vi.spyOn(askApi, 'askSaans').mockRejectedValue(new ApiError(kind, 'failed'));
    renderAsk();
    send('Is it safe?');
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(translate('en', key))).toBeDefined();
    expect(within(alert).getByRole('button', { name: 'Retry' })).toBeDefined();
    expect(screen.getByText('No questions yet. Pick one above or type your own.')).toBeDefined();
  });

  it('treats an unknown error as a network error', async () => {
    vi.spyOn(askApi, 'askSaans').mockRejectedValue(new Error('boom'));
    renderAsk();
    send('Is it safe?');
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(translate('en', 'error.network'))).toBeDefined();
  });

  it('sends the failed question again when Retry is pressed', async () => {
    const spy = vi
      .spyOn(askApi, 'askSaans')
      .mockRejectedValueOnce(new ApiError('server', 'failed'))
      .mockResolvedValueOnce(AI_ANSWER);
    renderAsk();
    send('Is it safe?');
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    await screen.findByText(AI_ANSWER.answer);
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[1]?.[0].question).toBe('Is it safe?');
  });

  it('asks for a city first when nothing is saved', () => {
    renderAsk('en', false);
    expect(screen.getByRole('heading', { level: 1, name: /Choose your city/i })).toBeDefined();
    expect(screen.queryByRole('textbox', { name: 'Your question' })).toBeNull();
  });

  it('shows Hindi labels and answers without raw placeholders', async () => {
    vi.spyOn(askApi, 'askSaans').mockResolvedValue(HI_ANSWER);
    renderAsk('hi');
    expect(screen.getByRole('heading', { level: 1, name: 'साँस से पूछें' })).toBeDefined();
    send('क्या मास्क चाहिए?', 'पूछें', 'आपका सवाल');
    await screen.findByText(HI_ANSWER.answer);
    expect(screen.getByText('साँस (नियम-आधारित जवाब)')).toBeDefined();
    expect(screen.getByText('आप')).toBeDefined();
    const text = document.body.textContent;
    expect(text).not.toContain('{');
    expect(text).not.toContain('undefined');
  });
});

describe('Ask Saans route', () => {
  beforeEach(resetTodayEnv);
  afterEach(cleanupTodayEnv);

  it('loads at /app/ask with its tab current and its title set', async () => {
    seed();
    render(
      <MemoryRouter initialEntries={['/app/ask']}>
        <App />
      </MemoryRouter>,
    );
    const heading = await screen.findByRole('heading', { level: 1, name: 'Ask Saans' }, { timeout: 5000 });
    expect(heading).toBeDefined();
    expect(screen.getByRole('link', { name: 'Ask Saans' }).getAttribute('aria-current')).toBe('page');
    expect(document.title).toBe('Ask Saans – Saans');
  });
});
