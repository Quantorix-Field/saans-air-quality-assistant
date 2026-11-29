import type { AirResponse } from '../../shared/schemas.js';
import type { ApiErrorKind } from './apiClient.js';

export type AirStatus = 'idle' | 'loading' | 'success' | 'error';

export interface AirState {
  status: AirStatus;
  data: AirResponse | undefined;
  error: ApiErrorKind | undefined;
  savedAt: number | undefined;
}

export type AirAction =
  | { type: 'reset' }
  | { type: 'cached'; data: AirResponse; savedAt: number }
  | { type: 'start' }
  | { type: 'success'; data: AirResponse; savedAt: number }
  | { type: 'failure'; error: ApiErrorKind };

export const INITIAL_AIR_STATE: AirState = {
  status: 'idle',
  data: undefined,
  error: undefined,
  savedAt: undefined,
};

export function airReducer(state: AirState, action: AirAction): AirState {
  switch (action.type) {
    case 'reset':
      return INITIAL_AIR_STATE;
    case 'cached':
      return { ...state, status: 'success', data: action.data, savedAt: action.savedAt };
    case 'start':
      return { ...state, status: 'loading', error: undefined };
    case 'success':
      return {
        status: 'success',
        data: action.data,
        savedAt: action.savedAt,
        error: undefined,
      };
    case 'failure':
      return { ...state, status: 'error', error: action.error };
  }
}
