/**
 * Plan page E2E tests (runs in CI via Playwright).
 * Numbers come from AIR_FIXTURE: PM2.5 102 now, 28 at 06:00 to 09:00, 185 at 18:00 to 21:00.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ADVICE_AI_FIXTURE, AIR_FIXTURE, DEFAULT_PROFILE, DELHI_PLACE } from './fixtures.js';

async function seedAppStorage(page: Page) {
  await page.addInitScript(
    ({ place, profile }) => {
      localStorage.setItem('saans:place', JSON.stringify(place));
      localStorage.setItem('saans:profile', JSON.stringify(profile));
    },
    { place: DELHI_PLACE, profile: DEFAULT_PROFILE },
  );
}

async function mockApis(page: Page, control: { airFails: boolean } = { airFails: false }) {
  await page.route('/api/air**', (route) =>
    route.fulfill({
      status: control.airFails ? 500 : 200,
      contentType: 'application/json',
      body: JSON.stringify(control.airFails ? { error: 'unavailable' } : AIR_FIXTURE),
    }),
  );
  await page.route('/api/advice**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(ADVICE_AI_FIXTURE),
    }),
  );
}

async function openPlan(page: Page) {
  await seedAppStorage(page);
  await mockApis(page);
  await page.goto('/app/plan');
  await expect(page.getByRole('region', { name: 'Cleanest times to go out' })).toBeVisible();
}

test('shows the windows and the dose for a one hour walk', async ({ page }) => {
  await openPlan(page);

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Plan your outing in Delhi');
  await expect(page.getByText('PM2.5 is 102 µg/m³')).toBeVisible();
  await expect(page.getByText('today 06:00 to 07:00, PM2.5 28')).toBeVisible();
  await expect(page.getByText('today 18:00, PM2.5 185')).toBeVisible();

  const dose = page.getByRole('region', { name: 'Estimated dose for this outing' });
  await expect(dose.getByText('Estimate: Walk, 60 minutes')).toBeVisible();
  await expect(dose.getByText('122.4 µg', { exact: true })).toBeVisible();
  await expect(dose.getByText('33.6 µg', { exact: true })).toBeVisible();
  await expect(dose.getByText('88.8 µg less (73% lower)')).toBeVisible();
  await expect(page.getByRole('radio', { name: '1 hour', exact: true })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Walk', exact: true })).toBeChecked();
});

test('changes the plan with the arrow keys alone', async ({ page }) => {
  await openPlan(page);

  await page.getByRole('radio', { name: '1 hour', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '1 hour 30 minutes', exact: true })).toBeChecked();
  await expect(page.getByText('today 06:00 to 08:00, PM2.5 28')).toBeVisible();
  await expect(page.getByText('Windows are whole hours. A 90-minute outing fits in a window of 2 h.')).toBeVisible();
  const dose = page.getByRole('region', { name: 'Estimated dose for this outing' });
  await expect(dose.getByText('183.6 µg', { exact: true })).toBeVisible();
  await expect(dose.getByText('50.4 µg', { exact: true })).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'Walk', exact: true })).toBeFocused();
  await expect(page.getByText(/Cycling and running make you breathe/)).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Cycle', exact: true })).toBeChecked();
  await expect(page.getByText(/Cycling and running make you breathe/)).toBeVisible();
});

test('moves between Today and Plan with the tab bar', async ({ page }) => {
  await seedAppStorage(page);
  await mockApis(page);
  await page.goto('/app');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');

  const tabs = page.getByRole('navigation', { name: 'App sections' });
  await tabs.getByRole('link', { name: 'Plan', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/plan$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Plan your outing in Delhi');
  await expect(tabs.getByRole('link', { name: 'Plan', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveTitle('Plan – Saans');

    // The shell moves focus to <main> shortly after a route change; wait for it before using the keyboard.
  await expect(page.locator('#main')).toBeFocused();
  const today = tabs.getByRole('link', { name: 'Today', exact: true });
  await today.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');
  await expect(today).toHaveAttribute('aria-current', 'page');
});

test('asks for a city first when nothing is saved', async ({ page }) => {
  await mockApis(page);
  await page.goto('/app/plan');
  await expect(page.getByRole('heading', { level: 1, name: /Choose your city/i })).toBeVisible();
  await expect(page.getByRole('group', { name: 'What will you do?' })).toHaveCount(0);
});

test('shows an alert with Retry when the air cannot be loaded, then recovers', async ({ page }) => {
  const control = { airFails: true };
  await seedAppStorage(page);
  await mockApis(page, control);
  await page.goto('/app/plan');

  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Could not load air quality data');
  await expect(page.getByRole('group', { name: 'How long will you be out?' })).toBeVisible();

  control.airFails = false;
  await alert.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Cleanest times to go out' })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe WCAG 2.2 AA check passes on Plan in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await openPlan(page);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test('Plan has no horizontal overflow at 320px width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openPlan(page);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});
