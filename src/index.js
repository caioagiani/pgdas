export { PgdasClient, servicosPrimeiraEntrega } from "./client.js";
export {
  PgdasError,
  PgdasApiNaoDisponivelError,
  PgdasValidationError,
  PgdasHttpError,
  PgdasTimeoutError,
} from "./errors.js";
export { HttpTransport } from "./transport.js";
export { validarCnpj, validarPeriodoApuracao } from "./validation.js";
export { carregarDeParaAtividades, carregarCompatibilidade } from "./tabelas.js";
import { PgdasClient } from "./client.js";
export default PgdasClient;
