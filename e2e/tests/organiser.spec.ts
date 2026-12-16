import { test, expect } from '@playwright/test';
import { STATE } from '../test-env';

test('D5: an organiser creates an event and a student books it', async ({ browser }) => {
  const organiserContext = await browser.newContext({ storageState: STATE.organiser });
  const studentContext = await browser.newContext({ storageState: STATE.student });
  const organiser = await organiserContext.newPage();
  const student = await studentContext.newPage();

  try {
    const title = `Two Seats ${Date.now()}`;
    const start = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16); // future date, "YYYY-MM-DDTHH:mm"

    // 1. The organiser creates an event with 2 seats using the form
    await organiser.goto('/events/new');
    await organiser.getByLabel('Title').fill(title);
    await organiser.getByLabel('Starts at').fill(start);
    await organiser.getByLabel('Location').fill('Lab 3');
    await organiser.getByLabel('Capacity').fill('2');
    await organiser.getByRole('button', { name: 'Create event' }).click();

    await expect(organiser).toHaveURL(/\/events\/\d+$/);
    await expect(organiser.getByRole('heading', { name: title })).toBeVisible();
    const eventUrl = organiser.url();

    // 2. The student finds it on the home page and books both seats
    await student.goto('/');
    await student.getByRole('link', { name: title }).click();
    await expect(student).toHaveURL(eventUrl);

    await student.getByRole('spinbutton', { name: 'Seats' }).fill('2');
    await student.getByRole('button', { name: 'Book' }).click();
    await expect(student).toHaveURL('/my-bookings');
    await expect(student.getByRole('listitem')).toContainText(title);
    // await expect(student.getByText(/booked/i)).toBeVisible(); // use your app's real confirmation text

    // 3. The organiser reloads the event page: "This event is full."
    await organiser.reload();
    await expect(organiser.getByText('This event is full.')).toBeVisible();
  } finally {
    await organiserContext.close();
    await studentContext.close();
  }
});
