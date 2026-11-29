import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/index.js';
import { PlanChoices } from '../src/features/plan/PlanChoices.js';
import type { PlanChoice } from '../src/features/plan/planModel.js';

const WALK_HOUR: PlanChoice = { minutes: 60, activity: 'walk' };

function renderChoices(choice: PlanChoice, onChange = vi.fn(), language: 'en' | 'hi' = 'en') {
  const view = render(
    <I18nProvider language={language}>
      <PlanChoices choice={choice} onChange={onChange} />
    </I18nProvider>,
  );
  return { onChange, ...view };
}

describe('PlanChoices', () => {
  it('has a labelled group for the duration and one for the activity', () => {
    renderChoices(WALK_HOUR);
    const duration = screen.getByRole('group', { name: 'How long will you be out?' });
    const activity = screen.getByRole('group', { name: 'What will you do?' });
    expect(within(duration).getAllByRole('radio')).toHaveLength(5);
    expect(within(activity).getAllByRole('radio')).toHaveLength(3);
  });

  it('offers the outing lengths and activities in order, one radio group name per group', () => {
    renderChoices(WALK_HOUR);
    const duration = within(screen.getByRole('group', { name: 'How long will you be out?' })).getAllByRole('radio');
    const activity = within(screen.getByRole('group', { name: 'What will you do?' })).getAllByRole('radio');
    expect(duration.map((radio) => radio.getAttribute('value'))).toEqual(['30', '60', '90', '120', '180']);
    expect(activity.map((radio) => radio.getAttribute('value'))).toEqual(['walk', 'cycle', 'run']);
    expect(new Set(duration.map((radio) => radio.getAttribute('name')))).toEqual(new Set(['plan-minutes']));
    expect(new Set(activity.map((radio) => radio.getAttribute('name')))).toEqual(new Set(['plan-activity']));
  });

  it('labels every radio with readable text', () => {
    renderChoices(WALK_HOUR);
    for (const name of ['30 minutes', '1 hour', '1 hour 30 minutes', '2 hours', '3 hours', 'Walk', 'Cycle', 'Run']) {
      expect(screen.getByRole('radio', { name })).toBeDefined();
    }
  });

  it('checks only the current choice', () => {
    renderChoices({ minutes: 90, activity: 'cycle' });
    const checked = screen.getAllByRole('radio').filter((radio) => (radio as HTMLInputElement).checked);
    expect(checked.map((radio) => radio.getAttribute('value'))).toEqual(['90', 'cycle']);
  });

  it('follows the choice it is given when it is rendered again', () => {
    const { rerender, onChange } = renderChoices(WALK_HOUR);
    rerender(
      <I18nProvider language="en">
        <PlanChoices choice={{ minutes: 180, activity: 'run' }} onChange={onChange} />
      </I18nProvider>,
    );
    expect((screen.getByRole('radio', { name: '3 hours' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: 'Run' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole('radio', { name: '1 hour' }) as HTMLInputElement).checked).toBe(false);
  });

  it('reports a new duration together with the unchanged activity', () => {
    const { onChange } = renderChoices({ minutes: 60, activity: 'cycle' });
    fireEvent.click(screen.getByRole('radio', { name: '2 hours' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ minutes: 120, activity: 'cycle' });
  });

  it('reports a new activity together with the unchanged duration', () => {
    const { onChange } = renderChoices({ minutes: 30, activity: 'walk' });
    fireEvent.click(screen.getByRole('radio', { name: 'Run' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({ minutes: 30, activity: 'run' });
  });

  it('shows Hindi labels', () => {
    renderChoices(WALK_HOUR, vi.fn(), 'hi');
    const duration = screen.getByRole('group', { name: 'आप कितनी देर बाहर रहेंगे?' });
    const activity = screen.getByRole('group', { name: 'आप क्या करेंगे?' });
    expect(within(duration).getByRole('radio', { name: '1 घंटा 30 मिनट' })).toBeDefined();
    expect(within(activity).getByRole('radio', { name: 'दौड़ना' })).toBeDefined();
    expect((within(activity).getByRole('radio', { name: 'पैदल चलना' }) as HTMLInputElement).checked).toBe(true);
  });
});
