import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteTransfer, listTransfers } from '../api/transferApi';
import type { TransferPage, TransferResponse } from '../types/transfer.types';
import { useTransferList } from './useTransferList';

vi.mock('../api/transferApi', () => ({
  listTransfers: vi.fn(),
  deleteTransfer: vi.fn(),
}));

const transfer: TransferResponse = {
  id: '8caa17f5-6e82-4d94-8e57-4ad7c982f1d2',
  sourceAccount: '1234567890',
  destinationAccount: '0987654321',
  amount: 1000,
  fee: 28,
  totalAmount: 1028,
  transferDate: '2026-12-30',
  scheduledAt: '2026-12-20T18:30:00Z',
};

function buildPage(overrides: Partial<TransferPage>): TransferPage {
  return {
    content: [transfer],
    page: 0,
    size: 10,
    totalElements: 1,
    totalPages: 1,
    first: true,
    last: true,
    empty: false,
    ...overrides,
  };
}

describe('useTransferList', () => {
  beforeEach(() => {
    vi.mocked(listTransfers).mockReset();
    vi.mocked(deleteTransfer).mockReset();
  });

  it('carrega o extrato e mapeia os metadados de paginação do backend', async () => {
    vi.mocked(listTransfers).mockResolvedValueOnce(
      buildPage({ page: 1, size: 20, totalElements: 45, totalPages: 3 }),
    );

    const state = useTransferList();

    expect(state.isEmpty.value).toBe(true);

    await state.fetchPage();

    expect(listTransfers).toHaveBeenCalledWith({ page: 0, size: 10 });
    expect(state.transfers.value).toEqual([transfer]);
    expect(state.pagination.value).toEqual({
      page: 2,
      rowsPerPage: 20,
      sortBy: '',
      descending: false,
      rowsNumber: 45,
    });
    expect(state.errorMessage.value).toBeNull();
  });

  it('aplica a paginação solicitada pelo evento request do QTable', async () => {
    vi.mocked(listTransfers).mockResolvedValueOnce(
      buildPage({ page: 2, size: 5, totalElements: 13 }),
    );

    const state = useTransferList();

    await state.onRequest({
      pagination: {
        page: 3,
        rowsPerPage: 5,
        sortBy: '',
        descending: false,
        rowsNumber: 13,
      },
    });

    expect(listTransfers).toHaveBeenCalledWith({ page: 2, size: 5 });
    expect(state.pagination.value).toEqual({
      page: 3,
      rowsPerPage: 5,
      sortBy: '',
      descending: false,
      rowsNumber: 13,
    });
  });

  it('apresenta mensagem de erro e mantém a possibilidade de retomar', async () => {
    vi.mocked(listTransfers).mockRejectedValueOnce({
      message: 'Não foi possível conectar ao servidor.',
      networkError: true,
    });

    const state = useTransferList();

    await state.fetchPage();

    expect(state.errorMessage.value).toBe('Não foi possível conectar ao servidor.');

    vi.mocked(listTransfers).mockResolvedValueOnce(buildPage({ empty: true, content: [] }));

    await state.retry();

    expect(state.errorMessage.value).toBeNull();
    expect(state.isEmpty.value).toBe(true);
    expect(state.transfers.value).toEqual([]);
  });

  it('exclui o agendamento e recarrega a página corrente', async () => {
    vi.mocked(listTransfers).mockResolvedValueOnce(
      buildPage({ page: 0, size: 10, totalElements: 2 }),
    );
    vi.mocked(deleteTransfer).mockResolvedValueOnce(undefined);
    vi.mocked(listTransfers).mockResolvedValueOnce(
      buildPage({ content: [], empty: true, totalElements: 1 }),
    );

    const state = useTransferList();

    await state.fetchPage();

    const removed = await state.removeTransfer(transfer.id);

    expect(removed).toBe(true);
    expect(state.removeError.value).toBeNull();
    expect(deleteTransfer).toHaveBeenCalledWith(transfer.id);
    expect(listTransfers).toHaveBeenLastCalledWith({ page: 0, size: 10 });
  });

  it('retorna à página anterior quando o último registro da página é excluído', async () => {
    vi.mocked(listTransfers).mockResolvedValueOnce(
      buildPage({ page: 1, size: 10, totalElements: 11, totalPages: 2 }),
    );
    vi.mocked(deleteTransfer).mockResolvedValueOnce(undefined);
    vi.mocked(listTransfers).mockResolvedValueOnce(
      buildPage({ content: [], empty: true, totalElements: 10, page: 0 }),
    );

    const state = useTransferList();

    await state.fetchPage();

    await state.removeTransfer(transfer.id);

    expect(listTransfers).toHaveBeenLastCalledWith({ page: 0, size: 10 });
    expect(state.pagination.value.page).toBe(1);
  });

  it('registra falha da exclusão sem descartar o extrato carregado', async () => {
    vi.mocked(listTransfers).mockResolvedValueOnce(buildPage({}));
    vi.mocked(deleteTransfer).mockRejectedValueOnce({
      message: 'Erro interno do servidor. Tente novamente em instantes.',
      networkError: false,
    });

    const state = useTransferList();

    await state.fetchPage();

    const removed = await state.removeTransfer(transfer.id);

    expect(removed).toBe(false);
    expect(state.removeError.value).toBe('Erro interno do servidor. Tente novamente em instantes.');
    expect(state.transfers.value).toEqual([transfer]);
    expect(listTransfers).toHaveBeenCalledTimes(1);
  });
});
