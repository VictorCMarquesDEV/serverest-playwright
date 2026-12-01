# BUG-001 · Cadastro de produto pela tela salva `C:\fakepath\...` no lugar da imagem

| Campo | Valor |
|---|---|
| Severidade | Média |
| Prioridade | Média |
| Camada | Web |
| Ambiente | https://front.serverest.dev (API https://serverest.dev) · Chromium 159 (Playwright 1.65.2) · Windows 10 |
| Encontrado em | 2026-12-01 |
| Status | Aberto |

## Passos para reproduzir
1. Entrar com um usuário administrador.
2. Abrir **Cadastrar Produtos** (`/admin/cadastrarprodutos`).
3. Preencher nome, preço, descrição e quantidade.
4. No campo **Imagem**, escolher um arquivo `foto.png`.
5. Clicar em **Cadastrar**.
6. Ver o produto em **Listar Produtos** e, como cliente, pesquisá-lo na loja.

## Resultado esperado
A imagem escolhida é enviada e aparece na loja junto com o produto.

## Resultado obtido
- O arquivo nunca é enviado. O front manda só o valor do `<input type="file">`, que o navegador mascara como `C:\fakepath\foto.png`:

  ```http
  POST /produtos
  Content-Type: application/json;charset=UTF-8

  {"nome":"Produto Explora B-com ...","preco":10,"descricao":"exploratorio","quantidade":1,"imagem":"C:\\fakepath\\foto.png"}
  ```

- A API responde `201 Cadastro realizado com sucesso` e grava o texto:

  ```json
  GET /produtos/{id}
  {"nome":"Produto Explora D ...","preco":10,"descricao":"exploratorio","quantidade":1,"imagem":"C:\\fakepath\\foto.png","_id":"8jCsMrwfdTmEeWkr"}
  ```

- A listagem do admin mostra `C:\fakepath\foto.png` como texto na coluna da imagem.
- A loja ignora o campo e mostra a figura padrão "Sem Imagem".
- Nenhuma mensagem avisa o administrador de que a imagem não foi salva.

## Evidências
| Listagem do admin | Card na loja |
|---|---|
| ![Listagem mostrando C:\fakepath\foto.png](evidencias/BUG-001-listagem-admin.png) | ![Card com "Sem Imagem"](evidencias/BUG-001-card-loja.png) |

Comparação: o mesmo cadastro **sem** imagem envia o corpo sem o campo `imagem` e também recebe `201`.

## Impacto
- Todo produto cadastrado pela tela fica sem foto na loja, mesmo quando o administrador escolheu uma. Num e-commerce, isso afeta diretamente a conversão.
- O administrador acha que salvou a imagem, porque a tela não avisa nada.
- Fica um dado inútil gravado (`C:\fakepath\...`), que vai precisar ser limpo quando o upload for corrigido.

## Observações
- **Causa provável:** o formulário lê `input.value` em vez de `input.files[0]` e envia JSON, que não leva arquivo. Para funcionar, o front precisa mandar `multipart/form-data` para um endpoint de upload, ou converter o arquivo em base64 ou URL antes do envio.
- **Contorno:** nenhum pela tela.
- O contrato da API para esse campo tem um problema separado: [BUG-002](BUG-002-campo-imagem-fora-da-documentacao.md).
- Os testes E2E de cadastro de produto não usam imagem ([`AdminProdutosPage.ts`](../../src/pages/AdminProdutosPage.ts)) até este bug ser resolvido.
