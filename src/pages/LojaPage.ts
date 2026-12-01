import type { Page } from '@playwright/test';

export class LojaPage {
  constructor(private readonly page: Page) {}

  async pesquisar(termo: string) {
    await this.page.getByTestId('pesquisar').fill(termo);
    await this.page.getByTestId('botaoPesquisar').click();
  }

  async adicionarPrimeiroNaLista() {
    await this.page.getByTestId('adicionarNaLista').first().click();
  }

  itensDaLista() {
    return this.page.getByTestId('shopping-cart-product-name');
  }
}
