import { PgdasValidationError } from "./errors.js";

/** Remove formatação e valida os dígitos verificadores de um CNPJ. */
export function validarCnpj(cnpj) {
  if (typeof cnpj !== "string") {
    throw new PgdasValidationError("CNPJ deve ser uma string.", "cnpj");
  }
  const digits = cnpj.replace(/\D/g, "");
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) {
    throw new PgdasValidationError(`CNPJ inválido: ${cnpj}`, "cnpj");
  }
  const check = (length) => {
    let sum = 0;
    let weight = length - 7;
    for (let i = 0; i < length; i++) {
      sum += Number(digits[i]) * weight--;
      if (weight < 2) weight = 9;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  if (check(12) !== Number(digits[12]) || check(13) !== Number(digits[13])) {
    throw new PgdasValidationError(`CNPJ inválido: ${cnpj}`, "cnpj");
  }
  return digits;
}

/** Valida período de apuração no formato AAAAMM. */
export function validarPeriodoApuracao(periodo) {
  const value = String(periodo ?? "");
  if (!/^\d{6}$/.test(value)) {
    throw new PgdasValidationError(
      `Período de apuração deve estar no formato AAAAMM: ${periodo}`,
      "periodoApuracao",
    );
  }
  const ano = Number(value.slice(0, 4));
  const mes = Number(value.slice(4, 6));
  if (ano < 2007 || mes < 1 || mes > 12) {
    throw new PgdasValidationError(
      `Período de apuração inválido: ${periodo}`,
      "periodoApuracao",
    );
  }
  return value;
}
