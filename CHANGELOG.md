# Changelog

## 0.1.0 — 2026-12-12

- Tabelas de domínio da Documentação de Apoio ao PGDAS-D 2027 v2 em JSON,
  com carregamento preguiçoso e cache: De/Para de atividades e Tabela de
  Compatibilidade (2027–2032 e 2033).
- Cliente pré-lançamento organizado por serviço sobre transporte HTTP
  injetável, com timeout, retry apenas para operações idempotentes e erros
  tipados.
- Validação local de CNPJ numérico e alfanumérico (IN RFB 2.229/2024) e
  período de apuração (AAAAMM).
- Transporte respeita `Retry-After` e só envia `content-type` com corpo.
- Tipos das tabelas e `types` antes de `default` nos `exports`.
- Serviços da primeira entrega da API (previsão: janeiro de 2027) ainda não
  fazem chamadas de rede: lançam `PgdasApiNaoDisponivelError` até os
  endpoints oficiais serem conferidos na documentação do Receita Integra.
