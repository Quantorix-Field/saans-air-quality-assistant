import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../../../shared/domain/types.js';
import type { Place, ProfileInput } from '../../../shared/schemas.js';
import type { ApiErrorKind } from '../../data/apiClient.js';
import { ApiError } from '../../data/apiClient.js';
import { askSaans } from '../../data/askApi.js';
import { cleanQuestion, toHistory } from './askModel.js';
import type { ChatTurn } from './askModel.js';

export interface UseAskResult {
  turns: readonly ChatTurn[];
  /** The question being answered right now. */
  pending: string | undefined;
  error: ApiErrorKind | undefined;
  ask: (question: string) => void;
  /** Sends the question that failed once more. */
  retry: () => void;
}

interface Failure {
  kind: ApiErrorKind;
  question: string;
}

/** Keeps the conversation and sends one question at a time. A newer page or an unmount cancels the call. */
export function useAsk(place: Place, profile: ProfileInput, language: Language): UseAskResult {
  const [turns, setTurns] = useState<readonly ChatTurn[]>([]);
  const [pending, setPending] = useState<string | undefined>(undefined);
  const [failure, setFailure] = useState<Failure | undefined>(undefined);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const ask = useCallback(
    (raw: string) => {
      const question = cleanQuestion(raw);
      if (!question || controllerRef.current) return;
      const controller = new AbortController();
      controllerRef.current = controller;
      setPending(question);
      setFailure(undefined);
      askSaans({ place, profile, language, question, history: toHistory(turns) }, controller.signal)
        .then((res) => {
          const asked: ChatTurn = { role: 'user', text: question };
          const answer: ChatTurn = { role: 'assistant', text: res.answer, source: res.source };
          if (!controller.signal.aborted) setTurns((prev) => [...prev, asked, answer]);
        })
        .catch((err: unknown) => {
          const kind = err instanceof ApiError ? err.kind : 'network';
          if (!controller.signal.aborted) setFailure({ kind, question });
        })
        .finally(() => {
          if (controller.signal.aborted) return;
          controllerRef.current = null;
          setPending(undefined);
        });
    },
    [place, profile, language, turns],
  );

  const retry = useCallback(() => {
    if (failure) ask(failure.question);
  }, [failure, ask]);

  return { turns, pending, error: failure?.kind, ask, retry };
}
