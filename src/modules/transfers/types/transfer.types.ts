/**
 * Contratos TypeScript da comunicação com a API de transferências.
 * Espelham os DTOs do backend, sem implementar regras de negócio.
 */

/** Corpo enviado para agendar uma transferência. */
export interface TransferRequest {
  /** Conta de origem com 10 dígitos numéricos. */
  sourceAccount: string;
  /** Conta de destino com 10 dígitos numéricos. */
  destinationAccount: string;
  /** Valor original da transferência, maior que zero. */
  amount: number;
  /** Data civil da transferência no formato ISO yyyy-MM-dd. */
  transferDate: string;
}

/** Transferência retornada pelo backend, incluindo taxas calculadas. */
export interface TransferResponse {
  /** UUID do agendamento. */
  id: string;
  sourceAccount: string;
  destinationAccount: string;
  /** Valor original informado no agendamento. */
  amount: number;
  /** Taxa calculada pelo backend. */
  fee: number;
  /** Valor original acrescido da taxa, calculado pelo backend. */
  totalAmount: number;
  /** Data civil da transferência no formato yyyy-MM-dd. */
  transferDate: string;
  /** Instante ISO 8601 do agendamento. */
  scheduledAt: string;
}

/**
 * Metadados de paginação retornados pelo Spring Data (`Page<T>`).
 * A estrutura pode conter campos adicionais do serializador; apenas
 * os campos efetivamente consumidos pelo frontend são tipados.
 */
export interface PageMetadata {
  /** Índice da página atual (base zero), serializado como `page` pelo backend. */
  page: number;
  /** Quantidade de registros por página. */
  size: number;
  /** Total de registros disponíveis. */
  totalElements: number;
  /** Total de páginas disponíveis. */
  totalPages: number;
  /** Indica se a página atual é a primeira. */
  first: boolean;
  /** Indica se a página atual é a última. */
  last: boolean;
  /** Indica se o conteúdo está vazio. */
  empty: boolean;
}

/** Resposta paginada de transferências. */
export interface TransferPage extends PageMetadata {
  content: TransferResponse[];
}

/** Parâmetros de consulta do extrato paginado. */
export interface TransferPageQuery {
  /** Índice da página (base zero). */
  page: number;
  /** Quantidade de registros por página. */
  size: number;
}
