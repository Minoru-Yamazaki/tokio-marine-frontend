import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { mountWithQuasar } from 'src/test/quasarMount';
import type { TransferResponse } from '../types/transfer.types';
import TransferForm from './TransferForm.vue';

vi.mock('../api/transferApi', () => ({
  scheduleTransfer: vi.fn(),
}));

import { scheduleTransfer } from '../api/transferApi';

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

type FormState = {
  sourceAccount: string;
  destinationAccount: string;
  amount: string;
  transferDate: string;
};

function fillValidForm(vm: unknown): void {
  const form = (vm as { form: FormState }).form;
  form.sourceAccount = '1234567890';
  form.destinationAccount = '0987654321';
  form.amount = '1000.50';
  form.transferDate = tomorrow();
}

describe('TransferForm', () => {
  beforeEach(() => {
    vi.mocked(scheduleTransfer).mockReset();
  });

  it('renderiza todos os campos obrigatórios com rótulos claros', () => {
    const wrapper = mountWithQuasar(TransferForm);

    const labels = wrapper.text();
    expect(labels).toContain('Conta de origem');
    expect(labels).toContain('Conta de destino');
    expect(labels).toContain('Valor da transferência');
    expect(labels).toContain('Data da transferência');
    expect(labels).toContain('Agendar transferência');
  });

  it('impede o envio quando os dados são inválidos', async () => {
    const wrapper = mountWithQuasar(TransferForm);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(scheduleTransfer).not.toHaveBeenCalled();
    expect(wrapper.emitted('submitted')).toBeUndefined();
  });

  it('envia dados válidos e emite o resultado retornado pelo backend', async () => {
    vi.mocked(scheduleTransfer).mockResolvedValueOnce(transfer);
    const wrapper = mountWithQuasar(TransferForm);

    fillValidForm(wrapper.vm);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(scheduleTransfer).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('submitted')).toHaveLength(1);
    expect(wrapper.emitted('submitted')?.[0]).toEqual([transfer]);
  });

  it('apresenta o erro do backend sem emitir o agendamento', async () => {
    vi.mocked(scheduleTransfer).mockRejectedValueOnce({
      message: 'Não foi possível processar a solicitação.',
      status: 400,
      validationMessages: ['Data deve ser futura.'],
      networkError: false,
    });

    const wrapper = mountWithQuasar(TransferForm);
    fillValidForm(wrapper.vm);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.emitted('submitted')).toBeUndefined();
    expect(wrapper.text()).toContain('Não foi possível processar a solicitação.');
    expect(wrapper.text()).toContain('Data deve ser futura.');
  });
});
