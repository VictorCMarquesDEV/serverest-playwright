import { test, expect } from '../../src/fixtures';
import { buildProduct } from '../../src/data/factories';
import { LoginPage } from '../../src/pages/LoginPage';
import { AdminProdutosPage } from '../../src/pages/AdminProdutosPage';

test.describe('E2E · Administração de produtos', () => {
  test('administrador cadastra produto pela tela e ele aparece na listagem e na API', async ({
    page,
    api,
    admin,
  }) => {
    const product = buildProduct();
    const loginPage = new LoginPage(page);
    const produtos = new AdminProdutosPage(page);

    await loginPage.goto();
    await loginPage.login(admin.user.email, admin.user.password);
    await expect(page).toHaveURL(/\/admin\/home$/);

    await produtos.gotoCadastro();
    await produtos.cadastrar(product);

    await expect(page).toHaveURL(/\/admin\/listarprodutos$/);
    await expect(produtos.linhaDoProduto(product.nome)).toBeVisible();

    const found = await (await api.findProductsByName(product.nome)).json();
    expect(found.quantidade).toBe(1);
    expect(found.produtos[0]).toMatchObject(product);
    api.trackProduct(found.produtos[0]._id, admin.token);
  });
});
