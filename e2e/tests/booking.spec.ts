import { test, expect } from '../fixtures';
import { STATE,users } from '../test-env';
import { LoginPage } from '../pages/LoginPage';


// Part D: every test starts logged in as Dara (needs C5)
// and gets its own event from the createEvent fixture (see fixtures.ts):
//   const event = await createEvent({ capacity: 5 });
test.use({ storageState: STATE.student });

test('D1: a student books seats and sees them in My bookings', async ({ page, createEvent }) => {

  // Event with 5 seats. Book 2 on its page. Expect /my-bookings and a list item
  await page.goto('/');
  const event = await createEvent({ capacity: 5 });
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('2');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page).toHaveURL('/my-bookings');
  
  await expect(page.getByRole('listitem')).toContainText(event.title);
  await expect(page.getByRole('listitem')).toContainText('2 seats');
  
  // with the event's title that says "2 seats".
});

test('D2: cancelling a booking asks first, then gives the seats back', async ({ page, createEvent, organiserApi }) => {
  const event = await createEvent({ capacity: 5, title: `Cancel Test ${Date.now()}` });

  // Book 3 seats through the UI
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('3');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page).toHaveURL('/my-bookings');

  // Only this event's row, even if the user has other bookings
  const row = page.getByRole('listitem').filter({ hasText: event.title });
  await expect(row).toBeVisible();

  // Capture the confirm() message and accept it
  let dialogMessage = '';
  page.once('dialog', async (dialog) => {
    dialogMessage = dialog.message();
    await dialog.accept();
  });

  await row.getByRole('button', { name: 'Cancel' }).click();

  await expect(row).toHaveCount(0);
  expect(dialogMessage).toBe(`Cancel 3 seat(s) for ${event.title}?`);

  // The API gives the seats back
  const res = await organiserApi.get(`/events/${event.id}`);
  expect((await res.json()).booked).toBe(0);
});

test('D3: asking for more seats than are left shows an error and books nothing', async ({ page, createEvent }) => {
  const event = await createEvent({ capacity: 3 });

  const bookingPosts: string[] = [];
  page.on('request', (req) => {
    const { pathname } = new URL(req.url());
    if (req.method() === 'POST' && pathname === `/events/${event.id}/bookings`) {
      bookingPosts.push(`${req.method()} ${req.url()}`);
    }
  });

  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('4');
  await page.getByRole('button', { name: 'Book' }).click();

  await expect(page.getByText('You can book at most 3 seats.')).toBeVisible();
  await expect(page).toHaveURL(`/events/${event.id}`);
  expect(bookingPosts).toEqual([]);
});

test('D4: booking the same event twice is refused', async ({ page, createEvent }) => {
  // Book 1 seat, go back to the event page, book again.
  const event = await createEvent({ capacity: 5 });
  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('1');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page).toHaveURL('/my-bookings');

  await page.goto(`/events/${event.id}`);
  await page.getByRole('spinbutton', { name: 'Seats' }).fill('1');
  await page.getByRole('button', { name: 'Book' }).click();

  // Expect the alert "You already booked this event" (the week 10 rule, from the API).
  await expect(page).toHaveURL(`/events/${event.id}`);
  await expect(page.getByRole('article')).toContainText('You already booked this event');
});


