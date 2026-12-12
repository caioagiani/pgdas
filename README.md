# pgdas (pré-lançamento, não oficial)

Cliente Node.js para a **API gratuita do PGDAS-D 2027** da Receita Federal,
publicada no Receita Integra com primeira entrega **prevista para janeiro de
2027** (previsão, não data garantida).

> Status honesto: a API ainda não está no ar e os endpoints/payloads oficiais
> ainda precisam ser conferidos na documentação. Esta versão **não faz
> chamadas de rede**. O que já funciona hoje são as tabelas de domínio.

## O que já funciona

Tabelas extraídas da Documentação de Apoio ao PGDAS-D 2027 v2 (Portal do
Simples Nacional, 11/12/2026, atualizada em 12/12/2026), em JSON:

- De/Para de atividades (até 2026 × a partir de 2027), nos dois sentidos;
- Tabela de Compatibilidade de atividades/qualificações por tributo
  (2027–2032 e 2033).

```js
import { carregarDeParaAtividades, carregarCompatibilidade } from "pgdas";

// Carregamento preguiçoso com cache: importar o cliente não lê os JSON.
const dePara = await carregarDeParaAtividades();
const compatibilidade = await carregarCompatibilidade();
```

## Serviços anunciados para a primeira entrega

- Consultar declaração/recibo
- Entregar declaração mensal
- Gerar DAS

Hoje esses serviços são pagos via Integra Contador (SERPRO). Acesso à API
nova: via Receita Integra, com validação de procuração eletrônica quando o
autor do pedido não é o próprio contribuinte; só pessoa jurídica.

```js
import { PgdasClient } from "pgdas";

const client = new PgdasClient();
// Lança PgdasApiNaoDisponivelError até a API sair e ser conferida:
await client.gerarDas({ cnpj: "11222333000181", periodoApuracao: "202701" });
```

## Fontes

- Documentação da API: https://docs-integrarfb.estaleiro.serpro.gov.br/servicos/simples-nacional/pgdasd2027/
- Documentação de apoio: https://www8.receita.fazenda.gov.br/SimplesNacional/Noticias/NoticiaCompleta.aspx?id=acc81bc4-b65e-4be9-8db1-c9cb3d637aa6

Projeto não oficial, sem vínculo com a Receita Federal ou o SERPRO.
Licença MIT.
