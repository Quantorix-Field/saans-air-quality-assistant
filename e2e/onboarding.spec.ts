/**
 * Onboarding + Settings E2E tests.
 * Playwright cannot run in the Android/Termux environment (Unsupported platform: android);
 * these tests run in CI.
 */
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  ADVICE_AI_FIXTURE,
  AIR_FIXTURE,
  DEFAULT_PROFILE,
  DELHI_PLACE,
  SINGLE_POINT_AIR,
} from './fixtures.js';

const GEOCODE_MOCK = { results: [DELHI_PLACE] };

async function mockApi(page: Page, airBody = AIR_FIXTURE) {
  await page.route('/api/geocode**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(GEOCODE_MOCK) }),
  );
  await page.route('/api/air**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(airBody) }),
  );
  await page.route('/api/advice**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ADVICE_AI_FIXTURE) }),
  );
}

test('full flow: search Delhi -> pick -> profile -> Today shows city and reload keeps it', async ({ page }) => {
  await mockApi(page);
  await page.goto('/app');
  await page.fill('#place-search-input', 'Delhi');
  await page.getByRole('button', { name: 'Delhi, Delhi, India' }).click();
  await page.getByRole('heading', { level: 1, name: 'Your profile' }).waitFor();
  await page.getByRole('button', { name: "Save and see today's air" }).click();

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');
  await expect(page.getByText('Poor', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');
});

test('single-point air shows not-enough-data state without axe violations', async ({ page }) => {
  await mockApi(page, SINGLE_POINT_AIR);
  await page.addInitScript(
    ({ place, profile }) => {
      localStorage.setItem('saans:place', JSON.stringify(place));
      localStorage.setItem('saans:profile', JSON.stringify(profile));
    },
    { place: DELHI_PLACE, profile: DEFAULT_PROFILE },
  );
  await page.goto('/app');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');
  await expect(page.getByRole('heading', { level: 2, name: 'Not enough data yet' })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});

test('keyboard-only completion', async ({ page }) => {
  await mockApi(page);
  await page.goto('/app');
  await page.getByRole('searchbox').focus();
  await page.keyboard.type('Delhi');
  const resultBtn = page.getByRole('button', { name: 'Delhi, Delhi, India' });
  await resultBtn.waitFor();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(resultBtn).toBeFocused();
  await page.keyboard.press('Enter');

  await page.getByRole('heading', { level: 1, name: 'Your profile' }).waitFor();
  const submitBtn = page.getByRole('button', { name: "Save and see today's air" });
  for (let i = 0; i < 20; i++) {
    const focused = await submitBtn.evaluate((el) => document.activeElement === el);
    if (focused) break;
    await page.keyboard.press('Tab');
  }
  await expect(submitBtn).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');
});

test('geolocation with granted permission completes step 1', async ({ page, context }) => {
  await mockApi(page);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 28.6139, longitude: 77.209 });
  await page.goto('/app');
  await page.getByRole('button', { name: 'Use my location' }).click();
  await page.getByRole('heading', { level: 1, name: 'Your profile' }).waitFor();
  await page.getByRole('button', { name: "Save and see today's air" }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in My location');
});

test('delete my data returns to onboarding', async ({ page }) => {
  await mockApi(page);
  await page.goto('/app');
  await page.evaluate(
    ({ place, profile }) => {
      localStorage.setItem('saans:place', JSON.stringify(place));
      localStorage.setItem('saans:profile', JSON.stringify(profile));
    },
    { place: DELHI_PLACE, profile: DEFAULT_PROFILE },
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Today in Delhi');

  await page.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Settings');
  await page.getByRole('button', { name: 'Delete my data', exact: true }).click();
  await page.locator('dialog[open]').waitFor();
  await page.locator('dialog[open]').getByRole('button', { name: 'Delete', exact: true }).click();

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Choose your city');
});
