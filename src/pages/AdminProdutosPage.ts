import type { Page } from '@playwright/test';
import type { NewProduct } from '../data/factories';

export class AdminProdutosPage {
  constructor(private readonly page: Page) {}

  async gotoCadastro() {
    await this.page.goto('/admin/cadastrarprodutos');
  }

  // Sem imagem: o envio de imagem é investigado nos testes exploratórios.
  async cadastrar(product: NewProduct) {
    await this.page.getByTestId('nome').fill(product.nome);
    await this.page.getByTestId('preco').fill(String(product.preco));
    await this.page.getByTestId('descricao').fill(product.descricao);
    await this.page.getByTestId('quantity').fill(String(product.quantidade));
    await this.page.getByTestId('cadastarProdutos').click();
  }

  linhaDoProduto(nome: string) {
    return this.page.getByRole('row').filter({ hasText: nome });
  }
}
