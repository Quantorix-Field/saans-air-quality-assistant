import type { ReactNode } from 'react';

function Icon28({ children }: { children: ReactNode }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

export function IconWind() {
  return (
    <Icon28>
      <path d="M4 10h14a4 4 0 0 0 0-8" />
      <path d="M4 14h18a4 4 0 0 1 0 8H20" />
      <path d="M4 18h8" />
    </Icon28>
  );
}

export function IconClock() {
  return (
    <Icon28>
      <circle cx="14" cy="14" r="11" />
      <path d="M14 8v6l4 2.5" />
    </Icon28>
  );
}

export function IconHome() {
  return (
    <Icon28>
      <path d="M4 14L14 5l10 9" />
      <path d="M6 12v10a1 1 0 0 0 1 1h5v-6h4v6h5a1 1 0 0 0 1-1V12" />
    </Icon28>
  );
}

export function IconLeaf() {
  return (
    <Icon28>
      <path d="M5 23C5 23 7 14 14 11C21 8 23 5 23 5C23 5 21 15 14 18C7 21 5 23 5 23Z" />
      <path d="M5 23l5-5" />
    </Icon28>
  );
}

export function IconChat() {
  return (
    <Icon28>
      <path d="M4 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-5 4V6Z" />
      <path d="M9 10h10M9 14h7" />
    </Icon28>
  );
}

export function IconLock() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <rect x="5" y="13" width="18" height="12" rx="2" />
        <path d="M9 13V9a5 5 0 0 1 10 0v4" />
      </g>
      <circle cx="14" cy="19" r="1.5" fill="currentColor" />
    </svg>
  );
}
