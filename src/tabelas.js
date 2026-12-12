/**
 * Tabelas de domínio da Documentação de Apoio ao PGDAS-D 2027 v2.
 * Carregamento preguiçoso: importar o cliente não carrega os ~59 KB de JSON;
 * cada tabela só é lida quando pedida (e fica em cache do módulo).
 */
let deParaCache;
let compatibilidadeCache;

export async function carregarDeParaAtividades() {
  deParaCache ??= (await import("./data/de-para-atividades.json", { with: { type: "json" } })).default;
  return deParaCache;
}

export async function carregarCompatibilidade() {
  compatibilidadeCache ??= (await import("./data/compatibilidade.json", { with: { type: "json" } })).default;
  return compatibilidadeCache;
}
