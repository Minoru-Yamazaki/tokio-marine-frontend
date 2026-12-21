import { describe, expect, it } from 'vitest';
import { mountWithQuasar } from 'src/test/quasarMount';
import type { TransferResponse } from '../types/transfer.types';
import TransferTable from './TransferTable.vue';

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

const pagination = {
  page: 1,
  rowsPerPage: 10,
  sortBy: '',
  descending: false,
  rowsNumber: 25,
};

function mountTable(rows: TransferResponse[]) {
  return mountWithQuasar(TransferTable, {
    props: {
      rows,
      loading: false,
      pagination,
    },
  });
}

describe('TransferTable', () => {
  it('apresenta os cabeçalhos previstos para o extrato', () => {
    const wrapper = mountTable([transfer]);

    const headers = wrapper.text();
    expect(headers).toContain('Conta de origem');
    expect(headers).toContain('Conta de destino');
    expect(headers).toContain('Valor original');
    expect(headers).toContain('Taxa');
    expect(headers).toContain('Valor total');
    expect(headers).toContain('Data da transferência');
    expect(headers).toContain('Data do agendamento');
    expect(headers).toContain('Ações');
  });

  it('renderiza os registros com valores e datas formatados', () => {
    const wrapper = mountTable([transfer]);

    const text = wrapper.text();
    expect(text).toContain('1234567890');
    expect(text).toContain('0987654321');
    expect(text).toContain('1.000,00');
    expect(text).toContain('28,00');
    expect(text).toContain('1.028,00');
    expect(text).toContain('30/12/2026');
    expect(text).toContain('20/12/2026');
  });

  it('emite view com o identificador ao acionar a ação de detalhes', async () => {
    const wrapper = mountTable([transfer]);

    const detailButtons = wrapper
      .findAll('button')
      .filter((button) => button.attributes('aria-label') === 'Ver detalhes do agendamento');

    expect(detailButtons.length).toBeGreaterThan(0);

    await detailButtons[0]?.trigger('click');

    const emitted = wrapper.emitted('view');
    expect(emitted).toHaveLength(1);
    expect(emitted?.[0]).toEqual([transfer.id]);
  });

  it('emite delete com o identificador ao acionar a ação de exclusão', async () => {
    const wrapper = mountTable([transfer]);

    const deleteButtons = wrapper
      .findAll('button')
      .filter((button) => button.attributes('aria-label') === 'Excluir agendamento');

    expect(deleteButtons.length).toBeGreaterThan(0);

    await deleteButtons[0]?.trigger('click');

    const emitted = wrapper.emitted('delete');
    expect(emitted).toHaveLength(1);
    expect(emitted?.[0]).toEqual([transfer.id]);
  });

  it('emite request com a paginação do QTable', async () => {
    const wrapper = mountTable([transfer]);

    await wrapper.findComponent({ name: 'QTable' }).vm.$emit('request', {
      pagination,
    });

    const emitted = wrapper.emitted('request');
    expect(emitted).toHaveLength(1);
    expect(emitted?.[0]).toEqual([{ pagination }]);
  });

  it('repassa update:pagination publicado pelo QTable', async () => {
    const wrapper = mountTable([transfer]);

    await wrapper.findComponent({ name: 'QTable' }).vm.$emit('update:pagination', pagination);

    const emitted = wrapper.emitted('update:pagination');
    expect(emitted).not.toHaveLength(0);
    expect(emitted?.[emitted.length - 1]).toEqual([pagination]);
  });
});
