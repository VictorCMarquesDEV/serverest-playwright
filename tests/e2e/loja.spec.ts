import { test, expect } from '../../src/fixtures';
import { LoginPage } from '../../src/pages/LoginPage';
import { LojaPage } from '../../src/pages/LojaPage';

test.describe('E2E · Loja', () => {
  test('cliente pesquisa um produto e o adiciona à lista de compras', async ({ page, api, admin, customer }) => {
    // Dado preparado pela API: o teste foca só no fluxo do cliente.
    const { product } = await api.seedProduct(admin.token);
    const loginPage = new LoginPage(page);
    const loja = new LojaPage(page);

    await loginPage.goto();
    await loginPage.login(customer.user.email, customer.user.password);
    await expect(page).toHaveURL(/\/home$/);

    await loja.pesquisar(product.nome);
    await loja.adicionarPrimeiroNaLista();

    await expect(page).toHaveURL(/\/minhaListaDeProdutos$/);
    await expect(loja.itensDaLista()).toContainText([product.nome]);
  });
});
