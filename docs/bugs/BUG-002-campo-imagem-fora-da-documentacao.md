# BUG-002 · API aceita o campo `imagem` em produtos, mas a documentação proíbe campos extras

| Campo | Valor |
|---|---|
| Severidade | Baixa |
| Prioridade | Baixa |
| Camada | API |
| Ambiente | https://serverest.dev · documentação versão 3.5.0 (`/swagger.json`) |
| Encontrado em | 2026-12-01 |
| Status | Aberto |

## Passos para reproduzir
1. Ler o contrato de `POST /produtos` em `https://serverest.dev/swagger.json` (`components.schemas.requestBodyProduto`).
2. Com token de administrador, enviar `POST /produtos` com os 4 campos obrigatórios e mais `"imagem": "foto.png"`.
3. Enviar o mesmo corpo trocando `imagem` por um campo desconhecido, `"foo": "bar"`.
4. Repetir o passo 2 com `PUT /produtos/{id}`.

## Resultado esperado
A API e a documentação dizem a mesma coisa: ou `imagem` é recusado como qualquer campo extra, ou ele aparece no contrato com tipo, formato e limites.

## Resultado obtido
A documentação lista só `nome`, `preco`, `descricao` e `quantidade`, com `"additionalProperties": false`. A API, porém, tem validação própria para `imagem`:

| Corpo enviado | Status | Resposta |
|---|---|---|
| sem `imagem` | 201 | `Cadastro realizado com sucesso` |
| `"foo": "bar"` | 400 | `{"foo":"foo não é permitido"}` |
| `"imagem": "foto.png"` | 201 | `Cadastro realizado com sucesso` |
| `"imagem": 123` | 400 | `{"imagem":"imagem deve ser uma string"}` |
| `"imagem": ""` | 400 | `{"imagem":"imagem não pode ficar em branco"}` |
| `"imagem": "aaa..."` (5.000 caracteres) | 201 | `Cadastro realizado com sucesso` |
| `"imagem": "C:\\fakepath\\foto.png"` | 201 | `Cadastro realizado com sucesso` |
| `PUT` com `"imagem": "nova.png"` | 200 | `Registro alterado com sucesso` (o `GET` devolve `"imagem":"nova.png"`) |

## Evidências
Requisições e respostas na tabela acima, executadas com o cliente de API do Playwright contra a API pública, com dados criados e apagados na mesma execução.

## Impacto
- Quem integra pela documentação não sabe que o campo existe, nem o formato esperado (URL? base64? nome de arquivo?).
- Ferramentas que validam contrato ou geram cliente a partir do `swagger.json` recusam um campo que a API aceita.
- Sem regra de formato nem tamanho, qualquer texto vira "imagem", o que permitiu o dado inválido do [BUG-001](BUG-001-imagem-do-produto-salva-caminho-falso.md).

## Observações
- **Causa provável:** a validação do schema na API foi atualizada para aceitar `imagem`, e o `swagger.json` não acompanhou.
- **Sugestão:** documentar `imagem` como opcional, definir o formato (por exemplo URL `http(s)`) e um tamanho máximo, ou remover o campo da API e do front.
- Os testes de API do projeto seguem a documentação atual e não enviam `imagem`.
