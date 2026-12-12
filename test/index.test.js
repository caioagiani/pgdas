import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PgdasClient,
  PgdasApiNaoDisponivelError,
  PgdasValidationError,
  HttpTransport,
  validarCnpj,
  validarPeriodoApuracao,
  carregarDeParaAtividades,
  carregarCompatibilidade,
  servicosPrimeiraEntrega,
} from "../src/index.js";

test("tabelas de domínio carregam sob demanda com dados reais", async () => {
  const dePara = await carregarDeParaAtividades();
  const compat = await carregarCompatibilidade();
  assert.ok(dePara.novaParaAntiga.length > 40);
  assert.ok(dePara.antigaParaNova.length > 40);
  assert.ok(compat.final2027_2032.length > 80);
  assert.equal(await carregarDeParaAtividades(), dePara); // cache
});

test("serviços da primeira entrega", () => {
  assert.deepEqual(servicosPrimeiraEntrega, [
    "consultar-declaracao-recibo",
    "entregar-declaracao-mensal",
    "gerar-das",
  ]);
});

test("validação de CNPJ e período", () => {
  assert.equal(validarCnpj("11.222.333/0001-81"), "11222333000181");
  assert.throws(() => validarCnpj("11222333000182"), PgdasValidationError);
  assert.throws(() => validarCnpj("11111111111111"), PgdasValidationError);
  assert.throws(() => validarCnpj("11222333000181x"), PgdasValidationError);
  assert.equal(validarPeriodoApuracao("202701"), "202701");
  assert.throws(() => validarPeriodoApuracao("202713"), PgdasValidationError);
  assert.throws(() => validarPeriodoApuracao("2027-01"), PgdasValidationError);
});

test("cliente valida antes de avisar indisponibilidade, sem rede", async () => {
  const client = new PgdasClient();
  await assert.rejects(
    () => client.gerarDas({ cnpj: "11222333000181", periodoApuracao: "202701" }),
    PgdasApiNaoDisponivelError,
  );
  await assert.rejects(
    () => client.gerarDas({ cnpj: "123", periodoApuracao: "202701" }),
    PgdasValidationError,
  );
});

test("transporte: retry só em idempotente, sem retry em POST", async () => {
  let calls = 0;
  const flaky = async () => {
    calls++;
    return calls < 3
      ? new Response("erro", { status: 503 })
      : Response.json({ ok: true });
  };
  const transport = new HttpTransport({ fetch: flaky, maxRetries: 2 });
  assert.deepEqual(await transport.request("/consulta"), { ok: true });
  assert.equal(calls, 3);

  calls = 0;
  const alwaysFail = async () => {
    calls++;
    return new Response("erro", { status: 503 });
  };
  const transport2 = new HttpTransport({ fetch: alwaysFail, maxRetries: 2 });
  await assert.rejects(() => transport2.request("/entregar", { method: "POST", body: {} }));
  assert.equal(calls, 1); // entrega nunca é repetida às cegas
});

test("transporte: timeout vira PgdasTimeoutError", async () => {
  const never = (_url, { signal }) =>
    new Promise((_resolve, reject) =>
      signal.addEventListener("abort", () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        reject(error);
      }),
    );
  const transport = new HttpTransport({ fetch: never, timeoutMs: 10, maxRetries: 0 });
  await assert.rejects(() => transport.request("/consulta"), /timeout/i);
});

test("CNPJ alfanumérico (IN RFB 2.229/2024)", () => {
  // Exemplo oficial da Receita Federal.
  assert.equal(validarCnpj("12.ABC.345/01DE-35"), "12ABC34501DE35");
  assert.equal(validarCnpj("12abc34501de35"), "12ABC34501DE35");
  assert.throws(() => validarCnpj("12ABC34501DE36"), PgdasValidationError);
  assert.throws(() => validarCnpj("12ABC34501DEA5"), PgdasValidationError);
  assert.throws(() => validarCnpj("AAAAAAAAAAAAAA"), PgdasValidationError);
});

test("transporte: respeita Retry-After e só manda content-type com corpo", async () => {
  const seen = [];
  let calls = 0;
  const fetchImpl = async (_url, init) => {
    seen.push(init.headers);
    calls++;
    return calls === 1
      ? new Response("", { status: 429, headers: { "retry-after": "0" } })
      : Response.json({ ok: true });
  };
  const transport = new HttpTransport({ fetch: fetchImpl, maxRetries: 1 });
  const started = Date.now();
  assert.deepEqual(await transport.request("/consulta"), { ok: true });
  assert.ok(Date.now() - started < 500, "Retry-After: 0 não deve esperar backoff");
  assert.equal(seen[0]["content-type"], undefined);
  assert.equal(seen[0].accept, "application/json");

  await new HttpTransport({ fetch: fetchImpl }).request("/x", { method: "POST", body: {} });
  assert.equal(seen.at(-1)["content-type"], "application/json");
});
