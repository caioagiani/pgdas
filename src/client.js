import { PgdasApiNaoDisponivelError } from "./errors.js";
import { HttpTransport } from "./transport.js";
import { validarCnpj, validarPeriodoApuracao } from "./validation.js";

/**
 * Serviços anunciados para a primeira entrega da API gratuita do
 * PGDAS-D 2027 (previsão: janeiro de 2027). Endpoints, autenticação exata
 * e payloads ainda NÃO foram conferidos na documentação oficial.
 */
export const servicosPrimeiraEntrega = Object.freeze([
  "consultar-declaracao-recibo",
  "entregar-declaracao-mensal",
  "gerar-das",
]);

/**
 * Cliente pré-lançamento, organizado por serviço sobre um transporte
 * injetável. Validação de entrada já é real (CNPJ, período AAAAMM);
 * nenhuma chamada de rede é feita até a API sair e ser conferida.
 */
export class PgdasClient {
  constructor(config = {}) {
    this.config = config;
    this.transport = config.transport ?? new HttpTransport(config);
  }

  async consultarDeclaracaoRecibo({ cnpj, periodoApuracao } = {}) {
    validarCnpj(cnpj);
    if (periodoApuracao !== undefined) validarPeriodoApuracao(periodoApuracao);
    throw new PgdasApiNaoDisponivelError("consultar-declaracao-recibo");
  }

  async entregarDeclaracaoMensal({ cnpj, periodoApuracao } = {}) {
    validarCnpj(cnpj);
    validarPeriodoApuracao(periodoApuracao);
    throw new PgdasApiNaoDisponivelError("entregar-declaracao-mensal");
  }

  async gerarDas({ cnpj, periodoApuracao } = {}) {
    validarCnpj(cnpj);
    validarPeriodoApuracao(periodoApuracao);
    throw new PgdasApiNaoDisponivelError("gerar-das");
  }
}
