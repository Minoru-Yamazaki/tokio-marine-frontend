import { describe, expect, it } from 'vitest';
import { mountWithQuasar } from 'src/test/quasarMount';
import type { TransferResponse } from '../types/transfer.types';
import TransferSummary from './TransferSummary.vue';

const transfer: TransferResponse = {
  id: '8caa17f5-6e82-4d94-8e57-4ad7c982f1d2',
  sourceAccount: '1234567890',
  destinationAccount: '0987654321',
  amount: 1000,
  fee: 28,
  totalAmount: 1028,
  transferDate: '2026-12-30',
  scheduledAt: '2026-12-20T18:30:00',
};

describe('TransferSummary', () => {
  it('apresenta todos os dados do agendamento com formatação aplicada', () => {
    const wrapper = mountWithQuasar(TransferSummary, {
      props: { transfer },
    });

    const text = wrapper.text();

    expect(text).toContain(transfer.id);
    expect(text).toContain('1234567890');
    expect(text).toContain('0987654321');
    expect(text).toContain('1.000,00');
    expect(text).toContain('28,00');
    expect(text).toContain('1.028,00');
    expect(text).toContain('30/12/2026');
    expect(text).toContain('20/12/2026');
    expect(text).toContain('Valor original');
    expect(text).toContain('Taxa');
    expect(text).toContain('Valor total');
    expect(text).toContain('Data da transferência');
    expect(text).toContain('Data do agendamento');
  });

  it('permite personalizar o título do resumo', () => {
    const wrapper = mountWithQuasar(TransferSummary, {
      props: { transfer, title: 'Agendamento confirmado' },
    });

    expect(wrapper.text()).toContain('Agendamento confirmado');
  });
});
