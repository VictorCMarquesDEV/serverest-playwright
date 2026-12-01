# Plano de testes · ServeRest

## 1. Objetivo
Garantir que os fluxos principais do ServeRest (cadastro, login, gestão de produtos e compra) funcionam e que as regras de negócio de estoque e permissão são respeitadas, tanto na API quanto na interface web.

## 2. Sistema sob teste
| Camada | Endereço | Observação |
|---|---|---|
| API REST | https://serverest.dev | Pública e compartilhada; documentação Swagger na própria URL |
| Front-end | https://front.serverest.dev | React; consome sempre a API pública |

## 3. Escopo
**Dentro**
- API: `/usuarios`, `/login`, `/produtos`, `/carrinhos`
- Web: login, cadastro de usuário, cadastro de produto (admin), pesquisa e lista de compras (cliente)

**Fora**
- Testes de carga contra a instância pública: ela é compartilhada e não é nossa. A carga entra numa fase futura, rodando o ServeRest localmente.
- Segurança ofensiva.
- Compatibilidade entre navegadores além do Chromium (fase futura).

## 4. Estratégia
A maior parte da cobertura fica na API, que é mais rápida e estável. A interface cobre só as jornadas que o usuário faz de ponta a ponta.

| Nível | O que valida | Ferramenta |
|---|---|---|
| API | Contrato, regras de negócio, permissões, validações | Playwright (`request`) |
| E2E | Jornadas completas do usuário na tela | Playwright + Page Objects |

Princípios:
- **Dados isolados:** cada teste cria os próprios dados com valores únicos e apaga tudo no fim, porque a API é compartilhada e os testes rodam em paralelo.
- **Preparação pela API:** os testes E2E criam pré-condições pela API e só usam a tela para o que estão validando.
- **Conferência na camada de dados:** quando a tela cadastra algo, o teste confirma o registro na API.
- **Seletores estáveis:** só `data-testid` ou papéis acessíveis, nunca classes de CSS.

## 5. Riscos e prioridade
| Risco | Impacto | Prioridade | Coberto por |
|---|---|---|---|
| Estoque inconsistente ao criar, cancelar ou concluir compra | Venda sem produto, prejuízo | Alta | `api/carrinhos.spec.ts` |
| Usuário comum acessando rota de administrador | Segurança e integridade | Alta | `api/produtos.spec.ts` |
| Exclusão de produto ou usuário com carrinho ativo | Dados órfãos | Alta | `api/produtos.spec.ts`, `api/usuarios.spec.ts` |
| Login aceitando credencial inválida | Segurança | Alta | `api/login.spec.ts`, `e2e/login.spec.ts` |
| Duplicidade de e-mail ou de nome de produto | Dados inconsistentes | Média | `api/usuarios.spec.ts`, `api/produtos.spec.ts` |
| Validação fraca de campos | Dados inválidos na base | Média | `api/usuarios.spec.ts`, `api/produtos.spec.ts` |
| Tela diverge da API | Usuário vê algo que não foi salvo | Média | `e2e/*.spec.ts` |

## 6. Técnicas aplicadas
- **Partição de equivalência:** credenciais válidas e inválidas; usuário administrador e comum.
- **Valor-limite:** quantidade no carrinho acima do estoque; preço 0; quantidade -1.
- **Tabela de decisão:** criação de produto por token ausente, usuário comum e administrador.
- **Transição de estado:** carrinho criado → cancelado ou concluído, com efeito no estoque.

## 7. Ambiente e execução
- Local: `npm test`
- CI: GitHub Actions a cada push, pull request e diariamente, com relatório publicado no GitHub Pages.

## 8. Critérios
- **Entrada:** API e front respondendo.
- **Saída:** todos os testes passando, ou falhas analisadas e registradas em `docs/bugs/`.
- **Bug:** todo comportamento divergente vira um relatório em `docs/bugs/`, no modelo de `docs/bugs/_modelo.md`.
