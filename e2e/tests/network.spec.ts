import { test, expect } from '../fixtures';
import { API_URL, STATE, WEB_URL } from '../test-env';

test('E1: a slow API shows "Loading..." first', async ({ page }) => {
  // page.route(`${API_URL}/events`, ...): wait 1.5 s, then route.continue().
  await page.route(`${API_URL}/events`, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });

  await page.goto(WEB_URL);
  await expect(page.getByText('Loading...')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Git Workshop' })).toBeVisible();
  await expect(page.getByText('Loading...')).toHaveCount(0);
  // Expect the status "Loading...", then the Git Workshop link, then no status.
});

test.describe('as a student', () => {
  test.use({ storageState: STATE.student });

  test('E2: the API error of a booking is shown on the page', async ({ page, createEvent }) => {
  const event = await createEvent({ capacity: 3 });

  await page.route(`${API_URL}/events/${event.id}/bookings`, async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    await route.fulfill({
      status: 409,
      contentType: 'application/json',
      body: JSON.stringify({
        statusCode: 409,
        message: 'Only 1 seat(s) left',
        error: 'Conflict',
      }),
    });
  });

  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('2');
  await page.getByRole('button', { name: 'Book' }).click();

  await expect(page.getByText('Only 1 seat(s) left')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Book' })).toBeEnabled();
});
});

test.describe('with an expired token', () => {
  // E3: give this describe a storageState written by hand (an object, not a file):
  // origin WEB_URL, localStorage campus-events-token = 'expired.token.value'

  test.describe('E3: expired token', () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [
        {
          origin: WEB_URL,
          localStorage: [
            { name: 'campus-events-token', value: 'expired.token.value' },
          ],
        },
      ],
    },
  });

  test('E3: the app logs you out instead of breaking', async ({ page }) => {
    // Start waiting BEFORE navigating, otherwise the response can be missed
    const meResponse = page.waitForResponse(
      (res) => new URL(res.url()).pathname === '/auth/me',
    );

    await page.goto('/');
    expect((await meResponse).status()).toBe(401);

    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
    await expect(page.getByText('Vue in Practice')).toBeVisible();
    await expect(page.getByText('Git Workshop')).toBeVisible();
     // your event list

    const token = await page.evaluate(() =>
      localStorage.getItem('campus-events-token'),
    );
    expect(token).toBeNull();
  });
});
});
