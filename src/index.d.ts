export interface PgdasClientConfig {
  /** Base do Receita Integra (a confirmar na documentação oficial). */
  baseUrl?: string;
  /** fetch customizado (testes/proxy/mTLS). */
  fetch?: typeof fetch;
  /** Timeout por requisição em ms. Padrão: 30000. */
  timeoutMs?: number;
  /** Retries apenas para operações idempotentes. Padrão: 2. */
  maxRetries?: number;
  headers?: Record<string, string>;
  /** Transporte customizado (injetável para testes). */
  transport?: HttpTransport;
}

export interface ConsultaParams {
  cnpj: string;
  periodoApuracao?: string;
}

export interface DeclaracaoParams {
  cnpj: string;
  periodoApuracao: string;
  [key: string]: unknown;
}

export declare const servicosPrimeiraEntrega: readonly string[];

export declare class PgdasError extends Error {
  code: string;
  constructor(message: string, options?: { code?: string; cause?: unknown });
}
export declare class PgdasApiNaoDisponivelError extends PgdasError {
  servico: string;
  constructor(servico: string);
}
export declare class PgdasValidationError extends PgdasError {
  field?: string;
  constructor(message: string, field?: string);
}
export declare class PgdasHttpError extends PgdasError {
  status?: number;
  body?: unknown;
  constructor(message: string, options?: { status?: number; body?: unknown; cause?: unknown });
}
export declare class PgdasTimeoutError extends PgdasError {
  timeoutMs: number;
  constructor(timeoutMs: number);
}

export declare class HttpTransport {
  constructor(config?: PgdasClientConfig);
  request(
    path: string,
    options?: {
      method?: string;
      body?: unknown;
      headers?: Record<string, string>;
      idempotent?: boolean;
    },
  ): Promise<unknown>;
}

export declare function validarCnpj(cnpj: string): string;
export declare function validarPeriodoApuracao(periodo: string | number): string;
export declare function carregarDeParaAtividades(): Promise<unknown>;
export declare function carregarCompatibilidade(): Promise<unknown>;

export declare class PgdasClient {
  constructor(config?: PgdasClientConfig);
  consultarDeclaracaoRecibo(params: ConsultaParams): Promise<never>;
  entregarDeclaracaoMensal(params: DeclaracaoParams): Promise<never>;
  gerarDas(params: DeclaracaoParams): Promise<never>;
}

export default PgdasClient;
