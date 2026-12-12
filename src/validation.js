import { PgdasValidationError } from "./errors.js";

const CNPJ_FORMATO = /^[0-9A-Z]{12}\d{2}$/;

/**
 * Remove formatação e valida os dígitos verificadores de um CNPJ, numérico
 * ou alfanumérico (IN RFB 2.229/2024, emitido a partir de julho de 2026).
 * Cada caractere vale `código ASCII - 48` (0–9 → 0–9, A–Z → 17–42); os
 * dois dígitos verificadores continuam numéricos. Retorna o CNPJ sem
 * máscara, em maiúsculas.
 */
export function validarCnpj(cnpj) {
  if (typeof cnpj !== "string") {
    throw new PgdasValidationError("CNPJ deve ser uma string.", "cnpj");
  }
  const value = cnpj.trim().replace(/[.\/\-\s]/g, "").toUpperCase();
  if (!CNPJ_FORMATO.test(value) || /^(.)\1{13}$/.test(value)) {
    throw new PgdasValidationError(`CNPJ inválido: ${cnpj}`, "cnpj");
  }
  const check = (length) => {
    let sum = 0;
    let weight = length - 7;
    for (let i = 0; i < length; i++) {
      sum += (value.charCodeAt(i) - 48) * weight--;
      if (weight < 2) weight = 9;
    }
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  if (check(12) !== Number(value[12]) || check(13) !== Number(value[13])) {
    throw new PgdasValidationError(`CNPJ inválido: ${cnpj}`, "cnpj");
  }
  return value;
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
