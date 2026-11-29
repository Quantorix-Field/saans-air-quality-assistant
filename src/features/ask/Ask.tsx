import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Place, ProfileInput } from '../../../shared/schemas.js';
import { SetupGate } from '../../app/SetupGate.js';
import type { ApiErrorKind } from '../../data/apiClient.js';
import { useI18n } from '../../i18n/index.js';
import type { MessageKey } from '../../i18n/index.js';
import { MAX_QUESTION } from './askModel.js';
import type { ChatTurn } from './askModel.js';
import { useAsk } from './useAsk.js';

const SUGGESTIONS = ['run', 'mask', 'home'] as const;

const ERROR_KEYS: Record<ApiErrorKind, MessageKey> = {
  network: 'error.network',
  rate_limited: 'error.rateLimited',
  server: 'error.server',
  invalid: 'error.invalid',
};

function AskForm({ busy, onSend }: { busy: boolean; onSend: (question: string) => void }) {
  const { t } = useI18n();
  const [draft, setDraft] = useState('');
  const blank = draft.trim() === '';

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (busy || blank) return;
    onSend(draft);
    setDraft('');
  };

  return (
    <form className="card plan-card form-stack" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="ask-input">
          {t('ask.label')}
        </label>
        <textarea
          id="ask-input"
          className="form-input"
          rows={3}
          maxLength={MAX_QUESTION}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-describedby="ask-hint"
        />
        <p id="ask-hint" className="form-note">
          {t('ask.hint', { max: String(MAX_QUESTION) })}
        </p>
      </div>
      <button type="submit" className="btn btn-primary" disabled={busy || blank}>
        {t('ask.send')}
      </button>
    </form>
  );
}

function Suggestions({ busy, onPick }: { busy: boolean; onPick: (question: string) => void }) {
  const { t } = useI18n();
  return (
    <section className="card plan-card" aria-labelledby="ask-suggestions-heading">
      <h2 id="ask-suggestions-heading">{t('ask.suggestionsHeading')}</h2>
      {SUGGESTIONS.map((id) => (
        <button
          key={id}
          type="button"
          className="btn btn-secondary btn-compact"
          disabled={busy}
          onClick={() => onPick(t(`ask.suggestion.${id}`))}
        >
          {t(`ask.suggestion.${id}`)}
        </button>
      ))}
    </section>
  );
}

interface AskStatusProps {
  pending: boolean;
  error: ApiErrorKind | undefined;
  onRetry: () => void;
}

function AskStatus({ pending, error, onRetry }: AskStatusProps) {
  const { t } = useI18n();
  if (pending) {
    return (
      <p className="card muted-note" role="status">
        {t('ask.sending')}
      </p>
    );
  }
  if (!error) return null;
  return (
    <div className="card error-state" role="alert">
      <p>{t(ERROR_KEYS[error])}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        {t('status.retry')}
      </button>
    </div>
  );
}

function TurnCard({ turn }: { turn: ChatTurn }) {
  const { t } = useI18n();
  const answerKey = turn.source === 'rules' ? 'ask.fromRules' : 'ask.fromAi';
  const label = turn.role === 'user' ? t('ask.you') : t(answerKey);
  return (
    <div className="card plan-card">
      <p className="muted-note">
        <strong>{label}</strong>
      </p>
      <p>{turn.text}</p>
    </div>
  );
}

function Conversation({ turns, pending }: { turns: readonly ChatTurn[]; pending: string | undefined }) {
  const { t } = useI18n();
  const isEmpty = turns.length === 0 && pending === undefined;
  return (
    <section className="plan-results" aria-labelledby="ask-conversation-heading">
      <h2 id="ask-conversation-heading">{t('ask.conversationHeading')}</h2>
      {isEmpty && <p className="muted-note">{t('ask.empty')}</p>}
      <div role="log" className="plan-results">
        {turns.map((turn, index) => (
          <TurnCard key={`${index}-${turn.role}`} turn={turn} />
        ))}
        {pending !== undefined && <TurnCard turn={{ role: 'user', text: pending }} />}
      </div>
    </section>
  );
}

function AskView({ place, profile }: { place: Place; profile: ProfileInput }) {
  const { t, language } = useI18n();
  const { turns, pending, error, ask, retry } = useAsk(place, profile, language);
  const busy = pending !== undefined;

  return (
    <section className="section plan-section" aria-labelledby="ask-heading">
      <div className="container plan-stack">
        <header className="card plan-header">
          <h1 id="ask-heading">{t('ask.title')}</h1>
          <p>{t('ask.lead', { place: place.name })}</p>
        </header>
        <AskForm busy={busy} onSend={ask} />
        <Suggestions busy={busy} onPick={ask} />
        <AskStatus pending={busy} error={error} onRetry={retry} />
        <Conversation turns={turns} pending={pending} />
        <p className="muted-note">{t('ask.note')}</p>
        <p className="muted-note">{t('today.medicalNote')}</p>
      </div>
    </section>
  );
}

/** Ask a question about today's air. One question at a time; nothing is saved. */
export function Ask() {
  return <SetupGate>{(place, profile) => <AskView place={place} profile={profile} />}</SetupGate>;
}
