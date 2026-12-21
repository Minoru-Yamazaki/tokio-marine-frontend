import { api } from 'src/modules/shared/http/httpClient';
import type {
  TransferPage,
  TransferPageQuery,
  TransferRequest,
  TransferResponse,
} from '../types/transfer.types';

const TRANSFERS_ENDPOINT = '/api/transfers';

/**
 * Serviço de comunicação com a API de transferências.
 * Concentra os caminhos HTTP e permanece independente de componentes Vue.
 */

/** Agenda uma nova transferência. */
export async function scheduleTransfer(payload: TransferRequest): Promise<TransferResponse> {
  const { data } = await api.post<TransferResponse>(TRANSFERS_ENDPOINT, payload);
  return data;
}

/** Consulta o extrato paginado de agendamentos. */
export async function listTransfers({ page, size }: TransferPageQuery): Promise<TransferPage> {
  const { data } = await api.get<TransferPage>(TRANSFERS_ENDPOINT, {
    params: { page, size },
  });
  return data;
}

/** Consulta os detalhes de um agendamento pelo identificador. */
export async function getTransferById(id: string): Promise<TransferResponse> {
  const { data } = await api.get<TransferResponse>(`${TRANSFERS_ENDPOINT}/${id}`);
  return data;
}

/** Exclui um agendamento pelo identificador. */
export async function deleteTransfer(id: string): Promise<void> {
  await api.delete(`${TRANSFERS_ENDPOINT}/${id}`);
}
