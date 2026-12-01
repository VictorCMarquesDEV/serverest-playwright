import { test, expect } from '../../src/fixtures';

test.describe('API · Login', () => {
  test('retorna token Bearer para credenciais válidas', async ({ api, customer }) => {
    const response = await api.login(customer.user.email, customer.user.password);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.message).toBe('Login realizado com sucesso');
    expect(body.authorization).toMatch(/^Bearer \S+$/);
  });

  const invalidas = [
    { caso: 'senha errada', email: (e: string) => e, password: 'SenhaErrada@1' },
    { caso: 'e-mail não cadastrado', email: () => 'nao.existe.qa@portfolio.dev', password: 'Senha@123' },
  ];

  for (const { caso, email, password } of invalidas) {
    test(`recusa login com ${caso}`, async ({ api, customer }) => {
      const response = await api.login(email(customer.user.email), password);

      expect(response.status()).toBe(401);
      expect(await response.json()).toEqual({ message: 'Email e/ou senha inválidos' });
    });
  }

  test('valida campos em branco', async ({ api }) => {
    const response = await api.login('', '');

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      email: 'email não pode ficar em branco',
      password: 'password não pode ficar em branco',
    });
  });
});
