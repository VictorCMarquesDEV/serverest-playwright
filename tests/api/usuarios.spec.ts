import { test, expect } from '../../src/fixtures';
import { buildUser } from '../../src/data/factories';

test.describe('API · Usuários', () => {
  test('cadastra usuário válido e permite consultá-lo pelo id', async ({ api }) => {
    const user = buildUser({ administrador: 'false' });

    const response = await api.createUser(user);
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.message).toBe('Cadastro realizado com sucesso');
    api.trackUser(body._id);

    const found = await api.getUser(body._id);
    expect(found.status()).toBe(200);
    expect(await found.json()).toMatchObject({
      _id: body._id,
      nome: user.nome,
      email: user.email,
      administrador: 'false',
    });
  });

  test('não permite cadastrar dois usuários com o mesmo e-mail', async ({ api, customer }) => {
    const response = await api.createUser(buildUser({ email: customer.user.email }));

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: 'Este email já está sendo usado' });
  });

  test('valida campos obrigatórios e formatos no cadastro', async ({ api }) => {
    const response = await api.createUser({
      nome: '',
      email: 'email-invalido',
      password: '',
      administrador: 'talvez' as never,
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      nome: 'nome não pode ficar em branco',
      email: 'email deve ser um email válido',
      password: 'password não pode ficar em branco',
      administrador: "administrador deve ser 'true' ou 'false'",
    });
  });

  test('rejeita consulta com id fora do formato', async ({ api }) => {
    const response = await api.getUser('id-curto');

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ id: 'id deve ter exatamente 16 caracteres alfanuméricos' });
  });

  test('não exclui usuário que tem carrinho cadastrado', async ({ api, admin, customer }) => {
    const { id: productId } = await api.seedProduct(admin.token);
    const cart = await api.createCart(customer.token, [{ idProduto: productId, quantidade: 1 }]);
    const { _id: cartId } = await cart.json();

    const response = await api.deleteUser(customer.id);

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      message: 'Não é permitido excluir usuário com carrinho cadastrado',
      idCarrinho: cartId,
    });
  });
});
