import { test, expect } from '../../src/fixtures';
import { LoginPage } from '../../src/pages/LoginPage';

test.describe('E2E · Login', () => {
  test('administrador entra e vê o painel de administração', async ({ page, admin }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(admin.user.email, admin.user.password);

    await expect(page).toHaveURL(/\/admin\/home$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(admin.user.nome);
  });

  test('cliente entra e vê a loja', async ({ page, customer }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(customer.user.email, customer.user.password);

    await expect(page).toHaveURL(/\/home$/);
    await expect(page.getByRole('heading', { name: 'Serverest Store' })).toBeVisible();
  });

  test('mostra erro com senha inválida e permanece no login', async ({ page, customer }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(customer.user.email, 'SenhaErrada@1');

    await expect(page.getByText('Email e/ou senha inválidos')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('logout encerra a sessão e volta para o login', async ({ page, customer }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(customer.user.email, customer.user.password);
    await expect(page).toHaveURL(/\/home$/);

    await page.getByTestId('logout').click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByTestId('entrar')).toBeVisible();
  });
});
