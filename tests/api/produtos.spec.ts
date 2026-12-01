import { test, expect } from '../../src/fixtures';
import { buildProduct } from '../../src/data/factories';

const TOKEN_INVALIDO = 'Token de acesso ausente, inválido, expirado ou usuário do token não existe mais';

test.describe('API · Produtos', () => {
  test('administrador cadastra produto e ele fica disponível na consulta', async ({ api, admin }) => {
    const product = buildProduct();

    const response = await api.createProduct(admin.token, product);
    expect(response.status()).toBe(201);
    const { message, _id } = await response.json();
    expect(message).toBe('Cadastro realizado com sucesso');
    api.trackProduct(_id, admin.token);

    const found = await api.getProduct(_id);
    expect(await found.json()).toMatchObject({ _id, ...product });
  });

  test('não permite dois produtos com o mesmo nome', async ({ api, admin }) => {
    const { product } = await api.seedProduct(admin.token);

    const response = await api.createProduct(admin.token, buildProduct({ nome: product.nome }));

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: 'Já existe produto com esse nome' });
  });

  test('valida campos obrigatórios e limites numéricos', async ({ api, admin }) => {
    const response = await api.createProduct(admin.token, { nome: '', preco: 0, descricao: '', quantidade: -1 });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      nome: 'nome não pode ficar em branco',
      preco: 'preco deve ser um número positivo',
      descricao: 'descricao não pode ficar em branco',
      quantidade: 'quantidade deve ser maior ou igual a 0',
    });
  });

  test('exige token para cadastrar produto', async ({ api }) => {
    const response = await api.createProduct(undefined, buildProduct());

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ message: TOKEN_INVALIDO });
  });

  test('bloqueia cadastro de produto por usuário que não é administrador', async ({ api, customer }) => {
    const response = await api.createProduct(customer.token, buildProduct());

    expect(response.status()).toBe(403);
    expect(await response.json()).toEqual({ message: 'Rota exclusiva para administradores' });
  });

  test('não exclui produto que faz parte de um carrinho', async ({ api, admin, customer }) => {
    const { id: productId } = await api.seedProduct(admin.token);
    const cart = await api.createCart(customer.token, [{ idProduto: productId, quantidade: 1 }]);
    const { _id: cartId } = await cart.json();

    const response = await api.deleteProduct(admin.token, productId);

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      message: 'Não é permitido excluir produto que faz parte de carrinho',
      idCarrinhos: [cartId],
    });
  });
});
