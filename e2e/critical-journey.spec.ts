// Risk coverage: test-plan.md Risk #3 (redirect), Risk #1 (AI generation), Risk #2 (source attribution)
// Seed: e2e/seed.spec.ts
import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env['SUPABASE_URL']!;
const SERVICE_ROLE_KEY = process.env['SUPABASE_SERVICE_ROLE_KEY']!;
const TEST_EMAIL = process.env['E2E_USER_EMAIL']!;
const TEST_PASSWORD = process.env['E2E_USER_PASSWORD']!;

// Mirror cleanup pattern from tests/integration/rls.spec.ts:130-143
test.afterEach(async () => {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !TEST_EMAIL) return;
  const client = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: users, error } = await client.auth.admin.listUsers({ perPage: 1000 });
  if (error) {
    console.warn('[e2e cleanup] listUsers failed:', error.message);
    return;
  }
  const user = users?.users.find((u) => u.email === TEST_EMAIL);
  if (user) await client.from('vehicles').delete().eq('user_id', user.id);
});

test.describe('Critical user journey', () => {
  test('unauthenticated visitor navigating to /dashboard is redirected to /login', async ({
    page,
  }) => {
    // Risk #3: auth guard must redirect unauthenticated navigation to sign-in
    await page.goto('/dashboard');
    await page.waitForURL(/\/login/);
    expect(page.url()).toContain('/login');
  });

  test('sign-in → add vehicle → AI schedule renders with source attribution', async ({ page }) => {
    // Stub the AI proxy so this test is deterministic and does not depend on
    // free-tier model availability, rate limits, or Worker deployment in CI.
    // Risk #1 and Risk #2 are still exercised: the app must render items and
    // every item must carry a non-empty source attribution.
    await page.route('**/api/ai', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  items: [
                    {
                      item: 'Oil change',
                      interval_km: 10000,
                      next_due_km: 55000,
                      next_due_date: null,
                      urgency: 'upcoming',
                      source: "Toyota Corolla 2020 owner's manual §7.2",
                    },
                    {
                      item: 'Air filter replacement',
                      interval_km: 30000,
                      next_due_km: 65000,
                      next_due_date: null,
                      urgency: 'due_soon',
                      source: 'Standard industry practice – annual or 30 000 km',
                    },
                  ],
                }),
              },
            },
          ],
        }),
      }),
    );

    // Step 1: Sign in using label-based locators (ion-input forwards its aria-label to the native input)
    await page.goto('/login');
    await page.getByLabel('Email').fill(TEST_EMAIL);
    await page.getByLabel('Password').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForURL(/\/dashboard/);

    // Step 2: Navigate directly to add-vehicle form
    await page.goto('/dashboard/vehicles/new');

    // Step 3: Fill required fields via accessible label locators
    await page.getByLabel('Make').fill('Toyota');
    await page.getByLabel('Model').fill('Corolla');
    await page.getByLabel('Year').fill('2020');
    await page.getByLabel('Engine capacity (L)').fill('2.0');

    // Step 4: Open the ion-select popover and pick Gasoline.
    // Ionic renders the popover options (ion-radio) in an overlay appended to <body>.
    await page.getByLabel('Fuel type').click();
    await page.locator('ion-select-popover ion-radio', { hasText: 'Gasoline' }).click();
    await expect(page.locator('ion-select-popover')).toBeHidden();

    // Step 5: Submit the form; wait for navigation to the vehicle detail / schedule-view page
    await page.getByRole('button', { name: /save car/i }).click();
    await page.waitForURL(/\/dashboard\/vehicles\/.+/);

    // Risk #1: at least one schedule card rendered (AI generation did not crash or return empty)
    // Budget is generous enough to cover the Supabase updateVehicle write +
    // Angular signal propagation + DOM render; no external AI latency because
    // the /api/ai endpoint is stubbed above.
    await expect(page.locator('[data-testid="schedule-item"]').first()).toBeVisible({
      timeout: 15_000,
    });

    // Risk #2: every schedule-item has a non-empty source attribution (guardrail enforced end-to-end)
    // Iterate over items, not sources — a sourceless item renders invisibly to the old source-only check.
    const items = page.locator('[data-testid="schedule-item"]');
    const itemCount = await items.count();
    expect(itemCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < itemCount; i++) {
      const src = items.nth(i).locator('[data-testid="schedule-item-source"]');
      await expect(src).toBeVisible();
      const text = await src.textContent();
      expect(text?.trim()).not.toBe('');
    }
  });
});
