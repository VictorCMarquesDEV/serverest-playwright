import type { APIRequestContext } from '@playwright/test';
import { buildProduct, buildUser, type Admin, type NewProduct, type NewUser } from '../data/factories';

export type Session = { user: NewUser; id: string; token: string };
export type CartItem = { idProduto: string; quantidade: number };

export class ServeRestApi {
  private readonly sessions: Session[] = [];
  private readonly products: { id: string; token: string }[] = [];
  private readonly users: string[] = [];

  constructor(private readonly request: APIRequestContext) {}

  // ---------- Usuários ----------
  createUser(user: Partial<NewUser>) {
    return this.request.post('/usuarios', { data: user });
  }

  getUser(id: string) {
    return this.request.get(`/usuarios/${id}`);
  }

  findUsersByEmail(email: string) {
    return this.request.get('/usuarios', { params: { email } });
  }

  deleteUser(id: string) {
    return this.request.delete(`/usuarios/${id}`);
  }

  // ---------- Login ----------
  login(email: string, password: string) {
    return this.request.post('/login', { data: { email, password } });
  }

  // ---------- Produtos ----------
  createProduct(token: string | undefined, product: Partial<NewProduct>) {
    return this.request.post('/produtos', {
      data: product,
      headers: token ? { Authorization: token } : {},
    });
  }

  getProduct(id: string) {
    return this.request.get(`/produtos/${id}`);
  }

  findProductsByName(nome: string) {
    return this.request.get('/produtos', { params: { nome } });
  }

  deleteProduct(token: string, id: string) {
    return this.request.delete(`/produtos/${id}`, { headers: { Authorization: token } });
  }

  // ---------- Carrinhos ----------
  createCart(token: string, produtos: CartItem[]) {
    return this.request.post('/carrinhos', { data: { produtos }, headers: { Authorization: token } });
  }

  concludePurchase(token: string) {
    return this.request.delete('/carrinhos/concluir-compra', { headers: { Authorization: token } });
  }

  cancelPurchase(token: string) {
    return this.request.delete('/carrinhos/cancelar-compra', { headers: { Authorization: token } });
  }

  // ---------- Preparação de dados ----------
  async createSession(administrador: Admin): Promise<Session> {
    const user = buildUser({ administrador });
    const created = await this.createUser(user);
    if (created.status() !== 201) {
      throw new Error(`Falha ao criar usuário (${created.status()}): ${await created.text()}`);
    }
    const { _id } = await created.json();

    const logged = await this.login(user.email, user.password);
    if (logged.status() !== 200) {
      throw new Error(`Falha no login (${logged.status()}): ${await logged.text()}`);
    }
    const { authorization } = await logged.json();

    const session = { user, id: _id as string, token: authorization as string };
    this.sessions.push(session);
    return session;
  }

  async seedProduct(token: string, overrides: Partial<NewProduct> = {}) {
    const product = buildProduct(overrides);
    const response = await this.createProduct(token, product);
    if (response.status() !== 201) {
      throw new Error(`Falha ao criar produto (${response.status()}): ${await response.text()}`);
    }
    const { _id } = await response.json();
    this.trackProduct(_id, token);
    return { id: _id as string, product };
  }

  // Registra dados criados dentro dos testes para a limpeza no fim.
  trackProduct(id: string, adminToken: string) {
    this.products.push({ id, token: adminToken });
  }

  trackUser(id: string) {
    this.users.push(id);
  }

  // Ordem importa: carrinho prende produto e usuário; produto precisa do token do admin.
  async cleanup() {
    for (const s of this.sessions) await this.cancelPurchase(s.token);
    for (const p of this.products) await this.deleteProduct(p.token, p.id);
    for (const s of this.sessions) await this.deleteUser(s.id);
    for (const id of this.users) await this.deleteUser(id);
  }
}
