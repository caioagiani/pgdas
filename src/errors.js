export class PgdasError extends Error {
  constructor(message, { code = "PGDAS_ERROR", cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = new.target.name;
    this.code = code;
  }
}

export class PgdasApiNaoDisponivelError extends PgdasError {
  constructor(servico) {
    super(
      `Serviço "${servico}" ainda não implementado: a API gratuita do ` +
        `PGDAS-D 2027 tem primeira entrega prevista para janeiro de 2027 e ` +
        `os endpoints/payloads oficiais ainda precisam ser conferidos na ` +
        `documentação do Receita Integra.`,
      { code: "API_NAO_DISPONIVEL" },
    );
    this.servico = servico;
  }
}

export class PgdasValidationError extends PgdasError {
  constructor(message, field) {
    super(message, { code: "VALIDATION_ERROR" });
    this.field = field;
  }
}

export class PgdasHttpError extends PgdasError {
  constructor(message, { status, body, cause } = {}) {
    super(message, { code: "HTTP_ERROR", cause });
    this.status = status;
    this.body = body;
  }
}

export class PgdasTimeoutError extends PgdasError {
  constructor(timeoutMs) {
    super(`Requisição excedeu o timeout de ${timeoutMs}ms.`, {
      code: "TIMEOUT",
    });
    this.timeoutMs = timeoutMs;
  }
}
