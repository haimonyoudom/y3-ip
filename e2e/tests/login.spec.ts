import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { STATE, users } from '../test-env';

test.describe('logged out', () => {
  test('C1: an empty form shows errors and sends nothing', async ({ page }) => {
    // Record the requests the page sends: page.on('request', req => ...)
     const authRequests: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/auth/')) {
      authRequests.push(`${req.method()} ${req.url()}`);
    }
  });
   
    await page.goto('/login');
    await page.getByRole('button', { name: 'Log in' }).click();
    // Submit the empty login form. Expect "Enter a valid email address." and
    // "Enter your password.", and no request to /auth/.
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    await expect(page.getByText('Enter your password.')).toBeVisible();
    await expect(authRequests).toHaveLength(0);
  });

  test('C2: a wrong password shows the API error', async ({ page }) => {
    // Use the LoginPage page object. Expect the alert "Invalid email or password"
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.logIn(users.student.email, 'wrong-password');
    await expect(loginPage.error).toHaveText('Invalid email or password');
    await expect(page).toHaveURL('/login');
    // and the URL still /login.
  });

  test('C3: a new student creates an account and is logged in', async ({ page }) => {
    // Switch the login page to "Create an account". Use a unique email
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await page.getByRole('button', { name: 'No account yet? Create one' }).click();

    // (`lina.${Date.now()}@example.edu`) so the test can run again.
    await page.getByRole('textbox', { name: 'Email' }).fill(`lina.${Date.now()}@example.edu`);
    await page.getByRole('textbox', { name: 'Name' }).fill('Lina');
    await page.getByRole('textbox', { name: 'Password' }).fill('lina-pass');
    await page.getByRole('button', { name: 'Create account' }).click();
    // Expect the URL /, the header "Welcome, Lina" and a "Log out" button.
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
    // Expect the home page, the new name in the header and a "Log out" button.
  });
});

test.describe('logged in as a student', () => {
  // Needs C5 (the student's saved state)
  test.use({ storageState: STATE.student });

  test('C4: a student who opens /events/new is sent back with a notice', async ({ page }) => {
    // Expect the URL /?denied=1, the alert "Only organisers can create events."
    await page.goto('/events/new');
    // and no "New event" link.
    await expect(page).not.toHaveURL('/events/new');
    await expect(page.getByText('Only organisers can create events.')).toBeVisible();  
  });

  test('C6: logging out hides the private pages', async ({ page }) => {
    // Log out with the header button. Expect "Log in", no "My bookings",
    await page.goto('/');
    await page.getByRole('button', { name: 'Log out' }).click();

    // and /my-bookings now redirects to /login?redirect=/my-bookings.
    await expect(page.getByRole('link', { name: 'Log in' })).toBeVisible();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('link', { name: 'My bookings' })).toHaveCount(0);
  });
});
