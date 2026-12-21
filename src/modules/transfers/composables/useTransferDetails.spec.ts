import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getTransferById } from '../api/transferApi';
import type { TransferResponse } from '../types/transfer.types';
import { useTransferDetails } from './useTransferDetails';

vi.mock('../api/transferApi', () => ({
  getTransferById: vi.fn(),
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

describe('useTransferDetails', () => {
  beforeEach(() => {
    vi.mocked(getTransferById).mockReset();
  });

  it('carrega os detalhes do agendamento pelo identificador', async () => {
    vi.mocked(getTransferById).mockResolvedValueOnce(transfer);

    const state = useTransferDetails(transfer.id);

    expect(state.transfer.value).toBeNull();

    await state.fetchTransfer();

    expect(getTransferById).toHaveBeenCalledWith(transfer.id);
    expect(state.transfer.value).toEqual(transfer);
    expect(state.loading.value).toBe(false);
    expect(state.notFound.value).toBe(false);
    expect(state.errorMessage.value).toBeNull();
  });

  it('trata agendamento inexistente como estado dedicado', async () => {
    vi.mocked(getTransferById).mockRejectedValueOnce({
      message: 'O recurso solicitado não foi encontrado.',
      status: 404,
      networkError: false,
    });

    const state = useTransferDetails('inexistente');

    await state.fetchTransfer();

    expect(state.notFound.value).toBe(true);
    expect(state.transfer.value).toBeNull();
    expect(state.errorMessage.value).toBeNull();
  });

  it('trata falhas de comunicação como erro recuperável', async () => {
    vi.mocked(getTransferById).mockRejectedValueOnce({
      message: 'Erro interno do servidor. Tente novamente em instantes.',
      status: 503,
      networkError: false,
    });

    const state = useTransferDetails(transfer.id);

    await state.fetchTransfer();

    expect(state.notFound.value).toBe(false);
    expect(state.errorMessage.value).toBe(
      'Erro interno do servidor. Tente novamente em instantes.',
    );

    vi.mocked(getTransferById).mockResolvedValueOnce(transfer);

    await state.fetchTransfer();

    expect(state.errorMessage.value).toBeNull();
    expect(state.transfer.value).toEqual(transfer);
  });
});
