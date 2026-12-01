<h1 align="center">ServeRest · Testes automatizados com Playwright</h1>

<p align="center">
  <a href="../../actions/workflows/tests.yml"><img src="../../actions/workflows/tests.yml/badge.svg" alt="Testes" /></a>
  <img src="https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white" />
</p>

<p align="center">
  Testes de <b>API</b> e <b>E2E</b> do <a href="https://serverest.dev">ServeRest</a>, um e-commerce de estudo com API REST e front-end em React.<br>
  <a href="https://victorcmarquesdev.github.io/serverest-playwright/"><b>📊 Último relatório de execução</b></a>
</p>

---

## Por que este projeto existe

Meu trabalho de QA no dia a dia está em repositórios privados. Este projeto mostra, em código aberto, como eu penso e organizo testes: estratégia, regras de negócio, dados isolados, Page Objects e CI.

## O que é testado

| Camada | Arquivo | Cenários |
|---|---|---|
| API | [`usuarios.spec.ts`](tests/api/usuarios.spec.ts) | cadastro, e-mail duplicado, validação de campos, id inválido, exclusão bloqueada por carrinho |
| API | [`login.spec.ts`](tests/api/login.spec.ts) | token Bearer, credenciais inválidas (data-driven), campos em branco |
| API | [`produtos.spec.ts`](tests/api/produtos.spec.ts) | cadastro, nome duplicado, limites numéricos, 401 sem token, 403 para não admin, exclusão bloqueada |
| API | [`carrinhos.spec.ts`](tests/api/carrinhos.spec.ts) | reserva de estoque, um carrinho por usuário, estoque insuficiente, cancelar devolve, concluir consome |
| E2E | [`login.spec.ts`](tests/e2e/login.spec.ts) | admin e cliente caem na área certa, senha inválida, logout |
| E2E | [`cadastro-usuario.spec.ts`](tests/e2e/cadastro-usuario.spec.ts) | cadastro pela tela conferido na API, e-mail duplicado |
| E2E | [`admin-produtos.spec.ts`](tests/e2e/admin-produtos.spec.ts) | admin cadastra produto, que aparece na listagem e na API |
| E2E | [`loja.spec.ts`](tests/e2e/loja.spec.ts) | cliente pesquisa produto e adiciona à lista de compras |

A estratégia completa, com riscos, prioridades e técnicas aplicadas, está no [plano de testes](docs/plano-de-testes.md).

## Bugs encontrados

Achados dos testes exploratórios, com passos, evidências e impacto:

| Id | Camada | Severidade | Resumo |
|---|---|---|---|
| [BUG-001](docs/bugs/BUG-001-imagem-do-produto-salva-caminho-falso.md) | Web | Média | Cadastro de produto pela tela salva `C:\fakepath\...` no lugar da imagem |
| [BUG-002](docs/bugs/BUG-002-campo-imagem-fora-da-documentacao.md) | API | Baixa | API aceita `imagem` em produtos, mas a documentação proíbe campos extras |

## Decisões de projeto

- **Pirâmide de testes:** as regras de negócio são cobertas na API, que é rápida e estável; o E2E fica para as jornadas que o usuário faz de ponta a ponta.
- **Dados isolados:** a API é pública e compartilhada, então cada teste cria os próprios dados com valores únicos, roda em paralelo e apaga tudo no fim, pelas [fixtures](src/fixtures.ts).
- **Preparação pela API:** os testes E2E criam pré-condições pela API e usam a tela só para o que estão validando. Fica mais rápido e com menos falhas intermitentes.
- **Tela conferida contra a API:** quando a interface cadastra algo, o teste confirma o registro na camada de dados.
- **Seletores estáveis:** só `data-testid` e papéis acessíveis, encapsulados em [Page Objects](src/pages).
- **Evidência em falha:** trace, print e vídeo só quando o teste falha.

## Estrutura

```
src/
  api/ServeRestApi.ts     cliente da API + limpeza dos dados criados
  data/factories.ts       geradores de dados únicos
  fixtures.ts             fixtures: api, admin, customer
  pages/                  Page Objects
tests/
  api/                    testes de API
  e2e/                    testes de interface
docs/
  plano-de-testes.md
  bugs/                   relatórios de bugs encontrados
```

## Como rodar

```bash
npm ci
npx playwright install chromium

npm test              # tudo
npm run test:api      # só API
npm run test:e2e      # só interface
npm run test:headed   # interface com o navegador aberto
npm run report        # abre o último relatório
```

Para testar outra instância da API: `API_URL=http://localhost:3000 npm run test:api`.

## CI

O [GitHub Actions](.github/workflows/tests.yml) roda a checagem de tipos e os testes a cada push, a cada pull request e uma vez por dia, já que o sistema testado é público e pode mudar sem aviso. O relatório HTML é publicado no GitHub Pages.

## Próximos passos

- [x] Testes exploratórios com relatórios em `docs/bugs/`
- [ ] Coleção Postman rodando com Newman no CI
- [ ] Testes de carga com k6 numa instância local do ServeRest
- [ ] Testes mobile com Maestro

---

<p align="center">Feito por <a href="https://github.com/VictorCMarquesDEV">Victor Cavalcanti</a> · Analista de QA</p>
