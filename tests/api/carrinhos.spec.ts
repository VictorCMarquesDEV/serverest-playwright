import { test, expect } from '../../src/fixtures';

// Regras de estoque: o carrinho reserva, cancelar devolve, concluir consome.
test.describe('API · Carrinhos e estoque', () => {
  const ESTOQUE_INICIAL = 10;

  test('criar carrinho reserva a quantidade no estoque', async ({ api, admin, customer }) => {
    const { id } = await api.seedProduct(admin.token, { quantidade: ESTOQUE_INICIAL });

    const response = await api.createCart(customer.token, [{ idProduto: id, quantidade: 3 }]);
    expect(response.status()).toBe(201);
    expect((await response.json()).message).toBe('Cadastro realizado com sucesso');

    const product = await (await api.getProduct(id)).json();
    expect(product.quantidade).toBe(ESTOQUE_INICIAL - 3);
  });

  test('permite apenas um carrinho por usuário', async ({ api, admin, customer }) => {
    const { id } = await api.seedProduct(admin.token);
    await api.createCart(customer.token, [{ idProduto: id, quantidade: 1 }]);

    const response = await api.createCart(customer.token, [{ idProduto: id, quantidade: 1 }]);

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ message: 'Não é permitido ter mais de 1 carrinho' });
  });

  test('recusa quantidade acima do estoque', async ({ api, admin, customer }) => {
    const { id } = await api.seedProduct(admin.token, { quantidade: 5 });

    const response = await api.createCart(customer.token, [{ idProduto: id, quantidade: 6 }]);

    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      message: 'Produto não possui quantidade suficiente',
      item: { idProduto: id, quantidade: 6, quantidadeEstoque: 5 },
    });
  });

  test('cancelar a compra devolve os itens ao estoque', async ({ api, admin, customer }) => {
    const { id } = await api.seedProduct(admin.token, { quantidade: ESTOQUE_INICIAL });
    await api.createCart(customer.token, [{ idProduto: id, quantidade: 4 }]);

    const response = await api.cancelPurchase(customer.token);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({
      message: 'Registro excluído com sucesso. Estoque dos produtos reabastecido',
    });
    const product = await (await api.getProduct(id)).json();
    expect(product.quantidade).toBe(ESTOQUE_INICIAL);
  });

  test('concluir a compra mantém o estoque baixado', async ({ api, admin, customer }) => {
    const { id } = await api.seedProduct(admin.token, { quantidade: ESTOQUE_INICIAL });
    await api.createCart(customer.token, [{ idProduto: id, quantidade: 4 }]);

    const response = await api.concludePurchase(customer.token);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: 'Registro excluído com sucesso' });
    const product = await (await api.getProduct(id)).json();
    expect(product.quantidade).toBe(ESTOQUE_INICIAL - 4);
  });

  test('informa quando o usuário não tem carrinho para concluir', async ({ api, customer }) => {
    const response = await api.concludePurchase(customer.token);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ message: 'Não foi encontrado carrinho para esse usuário' });
  });
});
