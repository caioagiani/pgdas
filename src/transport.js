import { PgdasHttpError, PgdasTimeoutError } from "./errors.js";

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const MAX_RETRY_AFTER_MS = 30_000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lê `Retry-After` (segundos ou data HTTP); limita a 30s. */
function retryAfterMs(response) {
  const header = response.headers?.get?.("retry-after");
  if (!header) return undefined;
  const seconds = Number(header);
  const ms = Number.isFinite(seconds)
    ? seconds * 1000
    : Date.parse(header) - Date.now();
  if (!Number.isFinite(ms)) return undefined;
  return Math.min(Math.max(ms, 0), MAX_RETRY_AFTER_MS);
}

/**
 * Transporte HTTP isolado dos serviços: timeout via AbortController,
 * retry com backoff exponencial + jitter apenas para métodos idempotentes
 * (GET/HEAD) ou quando `idempotent: true` é declarado explicitamente.
 * Entrega de declaração e geração de DAS nunca são repetidas às cegas.
 * Respeita `Retry-After` em 429/503.
 */
export class HttpTransport {
  constructor({
    baseUrl,
    fetch: fetchImpl = globalThis.fetch,
    timeoutMs = 30_000,
    maxRetries = 2,
    headers = {},
  } = {}) {
    if (typeof fetchImpl !== "function") {
      throw new TypeError("fetch não disponível; informe config.fetch.");
    }
    this.baseUrl = baseUrl?.replace(/\/$/, "");
    this.fetch = fetchImpl;
    this.timeoutMs = timeoutMs;
    this.maxRetries = maxRetries;
    this.headers = headers;
  }

  async request(path, { method = "GET", body, headers, idempotent } = {}) {
    const canRetry = idempotent ?? (method === "GET" || method === "HEAD");
    const url = this.baseUrl ? `${this.baseUrl}${path}` : path;
    let lastError;
    let waitMs;

    for (let attempt = 0; attempt <= (canRetry ? this.maxRetries : 0); attempt++) {
      if (attempt > 0) {
        await sleep(waitMs ?? Math.min(1000 * 2 ** (attempt - 1), 8000) + Math.random() * 250);
        waitMs = undefined;
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const response = await this.fetch(url, {
          method,
          headers: {
            accept: "application/json",
            ...(body === undefined ? {} : { "content-type": "application/json" }),
            ...this.headers,
            ...headers,
          },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
        const text = await response.text();
        const data = text ? safeJson(text) : null;
        if (!response.ok) {
          const error = new PgdasHttpError(
            `HTTP ${response.status} em ${method} ${path}`,
            { status: response.status, body: data ?? text },
          );
          if (canRetry && RETRYABLE_STATUS.has(response.status)) {
            lastError = error;
            waitMs = retryAfterMs(response);
            continue;
          }
          throw error;
        }
        return data;
      } catch (error) {
        if (error?.name === "AbortError") {
          lastError = new PgdasTimeoutError(this.timeoutMs);
        } else if (error instanceof PgdasHttpError) {
          throw error;
        } else {
          lastError = new PgdasHttpError(`Falha de rede em ${method} ${path}`, {
            cause: error,
          });
        }
        if (!canRetry) throw lastError;
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError;
  }
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
