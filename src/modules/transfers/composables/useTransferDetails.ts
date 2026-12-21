import { ref } from 'vue';
import { extractApiError } from 'src/modules/shared/http/httpClient';
import { getTransferById } from '../api/transferApi';
import type { TransferResponse } from '../types/transfer.types';

/**
 * Controla a consulta de detalhes de um agendamento pelo identificador,
 * distinguindo carregamento, recurso inexistente e falhas de comunicação.
 */
export function useTransferDetails(id: string) {
  const transfer = ref<TransferResponse | null>(null);
  const loading = ref(false);
  const notFound = ref(false);
  const errorMessage = ref<string | null>(null);

  async function fetchTransfer(): Promise<void> {
    if (loading.value) {
      return;
    }

    loading.value = true;
    errorMessage.value = null;
    notFound.value = false;

    try {
      transfer.value = await getTransferById(id);
    } catch (failure: unknown) {
      const apiError = extractApiError(failure);
      if (apiError.status === 404) {
        notFound.value = true;
      } else {
        errorMessage.value = apiError.message;
      }
    } finally {
      loading.value = false;
    }
  }

  return {
    transfer,
    loading,
    notFound,
    errorMessage,
    fetchTransfer,
  };
}
