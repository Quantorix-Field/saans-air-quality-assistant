import type { ComponentType } from 'react';
import type { MessageKey } from '../../i18n/index.js';
import { IconChat, IconClock, IconHome, IconLeaf, IconLock, IconWind } from './icons.js';

export interface FeatureItem {
  icon: ComponentType;
  title: MessageKey;
  desc: MessageKey;
}

export interface StepItem {
  n: string;
  title: MessageKey;
  desc: MessageKey;
}

export interface FaqItem {
  q: MessageKey;
  a: MessageKey;
}

export const FEATURES: readonly FeatureItem[] = [
  { icon: IconWind, title: 'landing.feature1.title', desc: 'landing.feature1.desc' },
  { icon: IconClock, title: 'landing.feature2.title', desc: 'landing.feature2.desc' },
  { icon: IconHome, title: 'landing.feature3.title', desc: 'landing.feature3.desc' },
  { icon: IconLeaf, title: 'landing.feature4.title', desc: 'landing.feature4.desc' },
  { icon: IconChat, title: 'landing.feature5.title', desc: 'landing.feature5.desc' },
  { icon: IconLock, title: 'landing.feature6.title', desc: 'landing.feature6.desc' },
];

export const STEPS: readonly StepItem[] = [
  { n: '1', title: 'landing.step1.title', desc: 'landing.step1.desc' },
  { n: '2', title: 'landing.step2.title', desc: 'landing.step2.desc' },
  { n: '3', title: 'landing.step3.title', desc: 'landing.step3.desc' },
];

export const FAQS: readonly FaqItem[] = [
  { q: 'landing.faq1.q', a: 'landing.faq1.a' },
  { q: 'landing.faq2.q', a: 'landing.faq2.a' },
  { q: 'landing.faq3.q', a: 'landing.faq3.a' },
  { q: 'landing.faq4.q', a: 'landing.faq4.a' },
];
