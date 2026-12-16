import { test, expect } from '../fixtures';
import { STATE } from '../test-env';

// Part F: these 4 tests fail. The app is fine: each test is wrong.
// Find why (read the error, open the trace), fix the TEST, and write one line
// above it saying what was wrong. Do not change the app.

test.describe('as organiser', () => {
  test.use({ storageState: STATE.organiser});

  test('F1: booking opens My bookings', async ({ page, createEvent }) => {
    const event = await createEvent({ capacity: 5 });
    await page.goto(`/events/${event.id}`);
    await page.getByLabel('Seats').fill('1');
    await page.getByRole('button', { name: 'Book' }).click();
    await expect(page).toHaveURL('/my-bookings');
    await expect(page.getByRole('listitem')).toContainText(event.title);
  });

  test('F3: cancelling a booking', async ({ page, createEvent, organiserApi }) => {
  const event = await createEvent({ capacity: 5, title: 'Cancel Me Event' });
  await organiserApi.post(`/events/${event.id}/bookings`, { data: { seats: 1 } });

  await page.goto('/my-bookings');
  const booking = page.getByRole('listitem').filter({ hasText: 'Cancel Me Event' });
  await expect(booking).toBeVisible(); // proves the page is loaded and logged in as the right user

  page.once('dialog', (dialog) => dialog.accept()); // only needed if the app asks to confirm

  const cancelResponse = page.waitForResponse(
    (res) => res.request().method() === 'DELETE' && res.url().includes('/bookings'),
  );
  await booking.getByRole('button', { name: 'Cancel' }).click();
  expect((await cancelResponse).ok()).toBeTruthy();

  await expect(page).toHaveURL('/my-bookings');
  await expect(booking).toHaveCount(0);
});

  test('F4: creating an event', async ({ page }) => {
  const title = `Hack Day ${Date.now()}`;
  const start = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16); // "YYYY-MM-DDTHH:mm"

  await page.goto('/events/new');
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Starts at').fill(start);
  await page.getByLabel('Location').fill('Lab 3');
  // fill 'Capacity' too if the form requires it
  await page.getByRole('button', { name: 'Create event' }).click();

  await expect(page).toHaveURL(/\/events\/\d+$/);
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
});
});

test('F2: opening the Git Workshop', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Git Workshop' }).click();
  await expect(page.getByRole('heading', { name: 'Git Workshop' })).toBeVisible();
});
