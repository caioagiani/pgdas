# pgdas — API do PGDAS-D 2027 (Simples Nacional) para Node.js

[![npm](https://img.shields.io/npm/v/pgdas.svg)](https://www.npmjs.com/package/pgdas)
[![CI](https://github.com/caioagiani/pgdas/actions/workflows/ci.yml/badge.svg)](https://github.com/caioagiani/pgdas/actions/workflows/ci.yml)
[![downloads](https://img.shields.io/npm/dm/pgdas.svg)](https://www.npmjs.com/package/pgdas)
[![types](https://img.shields.io/npm/types/pgdas.svg)](./src/index.d.ts)
[![license](https://img.shields.io/npm/l/pgdas.svg)](./LICENSE)

Cliente Node.js **não oficial** para a **API gratuita do PGDAS-D 2027** da
Receita Federal (Simples Nacional), publicada no **Receita Integra**:
consultar declaração e recibo, entregar declaração mensal e **gerar DAS**.
Alternativa gratuita ao Integra Contador (SERPRO) para esses serviços.

Inclui validação de **CNPJ alfanumérico** e as tabelas oficiais da
Documentação de Apoio ao PGDAS-D 2027 (De/Para de atividades e
Compatibilidade por tributo, já com **IBS e CBS** da Reforma Tributária).

- Zero dependências, ESM, tipos TypeScript inclusos.
- Node.js 20.10 ou superior.

> **Status:** a API tem primeira entrega **prevista para janeiro de 2027**
> (previsão, não data garantida). Os endpoints/payloads oficiais ainda
> precisam ser conferidos na documentação, então esta versão **não faz
> chamadas de rede**. Validação e tabelas já funcionam hoje.

## Instalação

```sh
npm install pgdas
```

## Validar CNPJ (numérico e alfanumérico)

Aceita o CNPJ alfanumérico da IN RFB 2.229/2024, emitido desde julho de 2026.

```js
import { validarCnpj, validarPeriodoApuracao } from "pgdas";

validarCnpj("12.ABC.345/01DE-35"); // "12ABC34501DE35"
validarCnpj("11.222.333/0001-81"); // "11222333000181"
validarPeriodoApuracao("202701"); // "202701"
// Entrada inválida lança PgdasValidationError (com .field).
```

## Tabelas do PGDAS-D 2027

Extraídas da Documentação de Apoio ao PGDAS-D 2027 v2 (Portal do Simples
Nacional, 11/12/2026, atualizada em 12/12/2026):

- De/Para de atividades (até 2026 × a partir de 2027), nos dois sentidos;
- Compatibilidade de atividades/qualificações por tributo (2027–2032 e 2033).

```js
import { carregarDeParaAtividades, carregarCompatibilidade } from "pgdas";

// Carregamento preguiçoso com cache: importar o pacote não lê os JSON.
const dePara = await carregarDeParaAtividades();
const compatibilidade = await carregarCompatibilidade();
```

Os dados vêm como na planilha oficial (primeira linha é o cabeçalho; células
mescladas viram `null`). Também disponíveis como JSON puro:
`pgdas/data/de-para-atividades.json` e `pgdas/data/compatibilidade.json`.

## Serviços da API (primeira entrega)

- Consultar declaração/recibo
- Entregar declaração mensal
- Gerar DAS

Acesso via Receita Integra, com procuração eletrônica quando o autor do
pedido não é o próprio contribuinte; só pessoa jurídica.

```js
import { PgdasClient } from "pgdas";

const client = new PgdasClient();
// Valida a entrada e lança PgdasApiNaoDisponivelError até a API sair:
await client.gerarDas({ cnpj: "11222333000181", periodoApuracao: "202701" });
```

O transporte HTTP já está pronto: timeout, retry com backoff só em operações
idempotentes (entrega de declaração e geração de DAS nunca são repetidas às
cegas), `Retry-After` e erros tipados (`PgdasHttpError`, `PgdasTimeoutError`).

## Fontes

- [Documentação da API PGDAS-D 2027](https://docs-integrarfb.estaleiro.serpro.gov.br/servicos/simples-nacional/pgdasd2027/)
- [Documentação de apoio (Portal do Simples Nacional)](https://www8.receita.fazenda.gov.br/SimplesNacional/Noticias/NoticiaCompleta.aspx?id=acc81bc4-b65e-4be9-8db1-c9cb3d637aa6)

## Contribuindo

Issues e PRs são bem-vindos. `npm test` roda a suíte (sem dependências).
Releases saem por tag `vX.Y.Z` via GitHub Actions, com provenance no npm.

Projeto não oficial, sem vínculo com a Receita Federal ou o SERPRO.
Licença MIT.
