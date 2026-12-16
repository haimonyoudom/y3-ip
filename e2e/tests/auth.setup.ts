import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { STATE, users } from '../test-env';

// Runs before the other tests (project "setup" in playwright.config.ts).
// Logs in through the real login page, then saves the browser state
// (the token the app keeps in localStorage) so other tests start logged in.

setup('log in as organiser', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.logIn(users.organiser.email, users.organiser.password);

  // Wait until the app shows that we are logged in, so the token is saved
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
  await page.context().storageState({ path: STATE.organiser });
});

// C5: the same for the student (users.student), saved to STATE.student.
// Also check that the header shows the student's name, Dara.
setup('log in as student', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(users.student.email);
  await page.getByLabel('Password').fill(users.student.password);
  await page.getByRole('button', { name: 'Log in' }).click();

  // Wait until login has really finished before saving the state
  await expect(page).not.toHaveURL('/login');
  await expect(page.getByText('Dara')).toBeVisible();

  await page.context().storageState({ path: STATE.student });
});
