import { createClient } from '@supabase/supabase-js';
import { test, expect } from '@playwright/test';

const SUPABASE_URL = process.env['SUPABASE_URL']!;
const SERVICE_ROLE_KEY = process.env['SUPABASE_SERVICE_ROLE_KEY']!;
const TEST_EMAIL = process.env['E2E_USER_EMAIL']!;
const TEST_PASSWORD = process.env['E2E_USER_PASSWORD']!;

// S-04 (car deletion UI) not yet implemented — clean up via service client
async function cleanupTestVehicles() {
  const client = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  // perPage:1000 avoids pagination losing the test user on larger projects
  const {
    data: { users },
  } = await client.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const user = users.find((u) => u.email === TEST_EMAIL);
  if (user) await client.from('vehicles').delete().eq('user_id', user.id);
}

// Teardown-before-setup: guarantees a clean start even after a previous crash
test.beforeEach(cleanupTestVehicles);
test.afterEach(cleanupTestVehicles);

test('north star: sign in → add car manually → AI schedule with sources', async ({ page }) => {
  // 1. Unauthenticated visitor is redirected to login
  await page.goto('/dashboard');
  await page.waitForURL(/\/login/);

  // 2. Sign in
  await page.getByRole('textbox', { name: /email/i }).fill(TEST_EMAIL);
  await page.getByRole('textbox', { name: /password/i }).fill(TEST_PASSWORD);
  await page.getByRole('button', { name: /sign in|log in|zaloguj/i }).click();
  await page.waitForURL(/\/dashboard/);

  // 3. Open add-car form
  await page.getByRole('link', { name: /add car|dodaj auto/i }).click();
  await page.waitForURL(/\/dashboard\/vehicles\/new/);

  await page.getByRole('textbox', { name: /make|marka/i }).fill('Toyota');
  await page.getByRole('textbox', { name: /model/i }).fill('Corolla');
  await page.getByRole('spinbutton', { name: /year|rok/i }).fill('2020');
  await page.getByRole('spinbutton', { name: /engine|pojemność/i }).fill('2.0');
  await page.locator('ion-select').click();
  await page.locator('ion-select-popover ion-radio', { hasText: 'Gasoline' }).click();

  // 4. Wait for AI proxy response BEFORE clicking — Promise must exist before the request fires
  const aiResponsePromise = page.waitForResponse((r) => r.url().includes('/api/ai'));

  await page.getByRole('button', { name: /save|generate|zapisz|utwórz/i }).click();

  // Wait for navigation to vehicle detail, then for the AI response to resolve
  await page.waitForURL(/\/dashboard\/vehicles\/.+/);
  const aiResponse = await aiResponsePromise;
  expect(aiResponse.status()).toBe(200);

  // 5. Schedule is visible — no explicit timeout, AI response already settled
  const scheduleItems = page.getByTestId('schedule-item');
  await expect(scheduleItems.first()).toBeVisible();
  expect(await scheduleItems.count()).toBeGreaterThanOrEqual(1);

  // 6. Guardrail: every visible item must carry a non-empty source
  const sources = page.getByTestId('schedule-item-source');
  const count = await sources.count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    const text = await sources.nth(i).textContent();
    expect(text?.trim()).not.toBe('');
  }
});
