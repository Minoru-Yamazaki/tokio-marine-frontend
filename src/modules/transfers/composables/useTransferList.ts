import { computed, ref } from 'vue';
import { extractApiError } from 'src/modules/shared/http/httpClient';
import { listTransfers } from '../api/transferApi';
import type { TransferResponse } from '../types/transfer.types';

/** Estado de paginação consumido pelo QTable em modo server-side. */
export interface TablePagination {
  page: number;
  rowsPerPage: number;
  sortBy: string;
  descending: boolean;
  rowsNumber: number;
}

/** Conteúdo do evento `request` emitido pelo QTable em modo server-side. */
export interface TableRequestPayload {
  pagination: {
    page: number;
    rowsPerPage: number;
    sortBy?: string;
    descending?: boolean;
    rowsNumber?: number;
  };
  filter?: unknown;
  getCellValue?: unknown;
}

const DEFAULT_ROWS_PER_PAGE = 10;

/**
 * Controla o extrato de agendamentos com paginação fornecida pelo backend.
 * A ordenação e a paginação permanecem no servidor.
 */
export function useTransferList() {
  const transfers = ref<TransferResponse[]>([]);
  const loading = ref(false);
  const errorMessage = ref<string | null>(null);

  const pagination = ref<TablePagination>({
    page: 1,
    rowsPerPage: DEFAULT_ROWS_PER_PAGE,
    sortBy: '',
    descending: false,
    rowsNumber: 0,
  });

  const isEmpty = computed(() => transfers.value.length === 0 && errorMessage.value === null);

  async function fetchPage(
    page = pagination.value.page - 1,
    size = pagination.value.rowsPerPage,
  ): Promise<void> {
    if (loading.value) {
      return;
    }

    loading.value = true;
    errorMessage.value = null;

    try {
      const data = await listTransfers({ page, size });
      transfers.value = data.content;
      pagination.value = {
        page: data.page + 1,
        rowsPerPage: data.size,
        sortBy: pagination.value.sortBy,
        descending: pagination.value.descending,
        rowsNumber: data.totalElements,
      };
    } catch (failure: unknown) {
      errorMessage.value = extractApiError(failure).message;
    } finally {
      loading.value = false;
    }
  }

  /** Manipulador do evento `request` do QTable em modo server-side. */
  async function onRequest(payload: TableRequestPayload): Promise<void> {
    const requested = payload.pagination;

    // Aplica a paginação solicitada imediatamente para que o QTable reflita
    // a escolha do usuário antes da resposta do backend chegar.
    pagination.value = {
      page: requested.page,
      rowsPerPage: requested.rowsPerPage,
      sortBy: requested.sortBy ?? pagination.value.sortBy,
      descending: requested.descending ?? pagination.value.descending,
      rowsNumber: requested.rowsNumber ?? pagination.value.rowsNumber,
    };

    await fetchPage(requested.page - 1, requested.rowsPerPage);
  }

  async function retry(): Promise<void> {
    await fetchPage();
  }

  return {
    transfers,
    loading,
    errorMessage,
    isEmpty,
    pagination,
    fetchPage,
    onRequest,
    retry,
  };
}
