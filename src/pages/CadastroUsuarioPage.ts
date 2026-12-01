import type { Page } from '@playwright/test';
import type { NewUser } from '../data/factories';

export class CadastroUsuarioPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/cadastrarusuarios');
  }

  async cadastrar(user: NewUser) {
    await this.page.getByTestId('nome').fill(user.nome);
    await this.page.getByTestId('email').fill(user.email);
    await this.page.getByTestId('password').fill(user.password);
    if (user.administrador === 'true') await this.page.getByTestId('checkbox').check();
    await this.page.getByTestId('cadastrar').click();
  }
}
