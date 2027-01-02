import { test as setup } from '@playwright/test';
import { LoginPage } from '../pageObjects/LoginPage';
import { AUTH_USER } from '../data/test-user';
import path from 'node:path';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('авторизація', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(AUTH_USER.email, AUTH_USER.password);
  await page.waitForURL('/');

  await page.context().storageState({ path: authFile });
});