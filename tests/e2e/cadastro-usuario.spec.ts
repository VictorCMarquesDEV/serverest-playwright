import { test, expect } from '../../src/fixtures';
import { buildUser } from '../../src/data/factories';
import { CadastroUsuarioPage } from '../../src/pages/CadastroUsuarioPage';

test.describe('E2E · Cadastro de usuário', () => {
  test('cliente se cadastra pela tela e o registro existe na API', async ({ page, api }) => {
    const user = buildUser({ administrador: 'false' });
    const cadastro = new CadastroUsuarioPage(page);

    await cadastro.goto();
    await cadastro.cadastrar(user);

    await expect(page.getByText('Cadastro realizado com sucesso')).toBeVisible();
    await expect(page).toHaveURL(/\/home$/);

    // Confere a camada de dados, não só a tela.
    const found = await (await api.findUsersByEmail(user.email)).json();
    expect(found.quantidade).toBe(1);
    expect(found.usuarios[0]).toMatchObject({ nome: user.nome, administrador: 'false' });
    api.trackUser(found.usuarios[0]._id);
  });

  test('impede cadastro com e-mail já usado', async ({ page, customer }) => {
    const cadastro = new CadastroUsuarioPage(page);

    await cadastro.goto();
    await cadastro.cadastrar(buildUser({ email: customer.user.email, administrador: 'false' }));

    await expect(page.getByText('Este email já está sendo usado')).toBeVisible();
    await expect(page).toHaveURL(/\/cadastrarusuarios$/);
  });
});
