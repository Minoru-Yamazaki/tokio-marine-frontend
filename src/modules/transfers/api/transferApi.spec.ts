import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from 'src/modules/shared/http/httpClient';
import { deleteTransfer, getTransferById, listTransfers, scheduleTransfer } from './transferApi';
import type { TransferPage, TransferResponse } from '../types/transfer.types';

vi.mock('src/modules/shared/http/httpClient', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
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

describe('transferApi', () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
    vi.mocked(api.get).mockReset();
    vi.mocked(api.delete).mockReset();
  });

  it('agenda transferência com o contrato de requisição definido', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({ data: transfer });

    const result = await scheduleTransfer({
      sourceAccount: '1234567890',
      destinationAccount: '0987654321',
      amount: 1000,
      transferDate: '2026-12-30',
    });

    expect(api.post).toHaveBeenCalledWith('/api/transfers', {
      sourceAccount: '1234567890',
      destinationAccount: '0987654321',
      amount: 1000,
      transferDate: '2026-12-30',
    });
    expect(result).toEqual(transfer);
  });

  it('consulta o extrato com parâmetros de paginação do backend', async () => {
    const page: TransferPage = {
      content: [transfer],
      page: 2,
      size: 20,
      totalElements: 45,
      totalPages: 3,
      first: false,
      last: false,
      empty: false,
    };
    vi.mocked(api.get).mockResolvedValueOnce({ data: page });

    const result = await listTransfers({ page: 2, size: 20 });

    expect(api.get).toHaveBeenCalledWith('/api/transfers', {
      params: { page: 2, size: 20 },
    });
    expect(result).toEqual(page);
  });

  it('consulta detalhes pelo identificador na rota correta', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: transfer });

    const result = await getTransferById(transfer.id);

    expect(api.get).toHaveBeenCalledWith(`/api/transfers/${transfer.id}`);
    expect(result).toEqual(transfer);
  });

  it('exclui o agendamento pelo identificador na rota correta', async () => {
    vi.mocked(api.delete).mockResolvedValueOnce({ data: null });

    await deleteTransfer(transfer.id);

    expect(api.delete).toHaveBeenCalledWith(`/api/transfers/${transfer.id}`);
  });
});
