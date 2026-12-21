import { beforeEach, describe, expect, it, vi } from 'vitest';
import { scheduleTransfer } from '../api/transferApi';
import type { TransferResponse } from '../types/transfer.types';
import { useTransferForm } from './useTransferForm';

vi.mock('../api/transferApi', () => ({
  scheduleTransfer: vi.fn(),
}));

function tomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const transfer: TransferResponse = {
  id: '8caa17f5-6e82-4d94-8e57-4ad7c982f1d2',
  sourceAccount: '1234567890',
  destinationAccount: '0987654321',
  amount: 1000,
  fee: 28,
  totalAmount: 1028,
  transferDate: tomorrow(),
  scheduledAt: '2026-12-20T18:30:00Z',
};

function fillValidForm(form: {
  sourceAccount: string;
  destinationAccount: string;
  amount: string;
  transferDate: string;
}): void {
  form.sourceAccount = '1234567890';
  form.destinationAccount = '0987654321';
  form.amount = '1000.50';
  form.transferDate = tomorrow();
}

describe('useTransferForm', () => {
  beforeEach(() => {
    vi.mocked(scheduleTransfer).mockReset();
  });

  it('envia o agendamento e armazena o resultado retornado', async () => {
    vi.mocked(scheduleTransfer).mockResolvedValueOnce(transfer);
    const { form, result, submitting, submit } = useTransferForm();

    fillValidForm(form);

    const promise = submit();
    expect(submitting.value).toBe(true);

    const submitted = await promise;

    expect(scheduleTransfer).toHaveBeenCalledWith({
      sourceAccount: '1234567890',
      destinationAccount: '0987654321',
      amount: 1000.5,
      transferDate: tomorrow(),
    });
    expect(submitted).toEqual(transfer);
    expect(result.value).toEqual(transfer);
    expect(submitting.value).toBe(false);
  });

  it('impede o envio quando os dados são inválidos', async () => {
    const { form, submitting, submit } = useTransferForm();

    form.sourceAccount = '123';
    form.destinationAccount = '123';
    form.amount = '0';
    form.transferDate = '';

    const submitted = await submit();

    expect(submitted).toBeNull();
    expect(scheduleTransfer).not.toHaveBeenCalled();
    expect(submitting.value).toBe(false);
  });

  it('exposição de mensagens de erro do backend sem perder o estado', async () => {
    vi.mocked(scheduleTransfer).mockRejectedValueOnce({
      message: 'Falha de negócio.',
      status: 400,
      validationMessages: ['Data inválida.'],
      networkError: false,
    });

    const { form, error, submitting, submit } = useTransferForm();

    fillValidForm(form);
    const submitted = await submit();

    expect(submitted).toBeNull();
    expect(error.value?.message).toBe('Falha de negócio.');
    expect(error.value?.validationMessages).toEqual(['Data inválida.']);
    expect(submitting.value).toBe(false);
  });

  it('impede envios duplicados enquanto a solicitação está em andamento', async () => {
    let resolveRequest: (value: TransferResponse) => void = () => undefined;
    vi.mocked(scheduleTransfer).mockImplementationOnce(
      () =>
        new Promise<TransferResponse>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    const { form, submit } = useTransferForm();
    fillValidForm(form);

    const first = submit();
    const second = submit();

    await second;

    expect(scheduleTransfer).toHaveBeenCalledTimes(1);

    resolveRequest(transfer);
    const submitted = await first;

    expect(submitted).toEqual(transfer);
  });
});
