/** Ask Saans E2E tests (runs in CI via Playwright). The /api/ask endpoint is mocked. */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { DEFAULT_PROFILE, DELHI_PLACE } from './fixtures.js';

const ANSWER = { source: 'ai', language: 'en', answer: 'Early morning is the cleanest time for a run.' };

interface AskControl {
  fail: boolean;
  bodies: unknown[];
}

async function openAsk(page: Page, control: AskControl = { fail: false, bodies: [] }): Promise<AskControl> {
  await page.addInitScript(
    ({ place, profile }) => {
      localStorage.setItem('saans:place', JSON.stringify(place));
      localStorage.setItem('saans:profile', JSON.stringify(profile));
    },
    { place: DELHI_PLACE, profile: DEFAULT_PROFILE },
  );
  await page.route('/api/ask**', (route) => {
    control.bodies.push(route.request().postDataJSON());
    return route.fulfill({
      status: control.fail ? 500 : 200,
      contentType: 'application/json',
      body: JSON.stringify(control.fail ? { error: 'unavailable' } : ANSWER),
    });
  });
  await page.goto('/app/ask');
  await expect(page.getByRole('heading', { level: 1, name: 'Ask Saans' })).toBeVisible();
  return control;
}

async function askQuestion(page: Page, question: string): Promise<void> {
  await page.getByRole('textbox', { name: 'Your question' }).fill(question);
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
}

test('asks a question and shows the answer with its label', async ({ page }) => {
  const control = await openAsk(page);
  await askQuestion(page, 'Is it safe to run?');

  const log = page.getByRole('log');
  await expect(log.getByText(ANSWER.answer)).toBeVisible();
  await expect(log.getByText('Saans (AI answer)')).toBeVisible();
  await expect(log.getByText('Is it safe to run?')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your question' })).toHaveValue('');
  expect(control.bodies[0]).toMatchObject({
    question: 'Is it safe to run?',
    language: 'en',
    lat: 28.61,
    lon: 77.21,
    history: [],
  });
});

test('sends a suggested question with one tap', async ({ page }) => {
  const control = await openAsk(page);
  await page.getByRole('button', { name: 'Do I need a mask for my commute?', exact: true }).click();

  await expect(page.getByRole('log').getByText(ANSWER.answer)).toBeVisible();
  expect(control.bodies[0]).toMatchObject({ question: 'Do I need a mask for my commute?' });
});

test('shows an alert with Retry when the answer fails, then recovers', async ({ page }) => {
  const control = await openAsk(page, { fail: true, bodies: [] });
  await askQuestion(page, 'Is it safe to run?');

  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Server error');

  control.fail = false;
  await alert.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('log').getByText(ANSWER.answer)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('is the fourth tab and sets the page title', async ({ page }) => {
  await openAsk(page);

  const tabs = page.getByRole('navigation', { name: 'App sections' });
  await expect(tabs.getByRole('link')).toHaveCount(4);
  await expect(tabs.getByRole('link', { name: 'Ask Saans', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveTitle('Ask Saans – Saans');
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe WCAG 2.2 AA check passes on Ask Saans in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await openAsk(page);
    await askQuestion(page, 'Is it safe to run?');
    await expect(page.getByRole('log').getByText(ANSWER.answer)).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test('Ask Saans has no horizontal overflow at 320px width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openAsk(page);
  await askQuestion(page, 'Is it safe to run?');
  await expect(page.getByRole('log').getByText(ANSWER.answer)).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});
