<template>
  <q-table
    flat
    bordered
    title="Extrato de agendamentos"
    :rows="rows"
    :columns="columns"
    row-key="id"
    :loading="loading"
    :pagination="pagination"
    :rows-per-page-options="[5, 10, 20]"
    binary-state-sort
    no-data-label="Nenhum agendamento encontrado."
    @update:pagination="onPaginationUpdate"
    @request="onRequest"
  >
    <template #body-cell-actions="cellProps">
      <q-td :props="cellProps">
        <q-btn
          flat
          round
          dense
          icon="visibility"
          color="primary"
          aria-label="Ver detalhes do agendamento"
          :disable="removing"
          @click.stop="emit('view', cellProps.row.id)"
        />
        <q-btn
          flat
          round
          dense
          icon="delete"
          color="negative"
          aria-label="Excluir agendamento"
          :disable="removing"
          @click.stop="emit('delete', cellProps.row.id)"
        />
      </q-td>
    </template>
  </q-table>
</template>

<script setup lang="ts">
import type { QTableColumn } from 'quasar';
import type { TablePagination, TableRequestPayload } from '../composables/useTransferList';
import {
  formatCurrency,
  formatScheduledAt,
  formatTransferDate,
} from '../utils/transfer.formatters';
import type { TransferResponse } from '../types/transfer.types';

/** Formato publicado pelo QTable no evento `update:pagination`. */
interface QTablePaginationPayload {
  page: number;
  rowsPerPage: number;
  sortBy: string | null;
  descending: boolean;
  rowsNumber?: number;
}

const props = withDefaults(
  defineProps<{
    rows: TransferResponse[];
    loading?: boolean;
    removing?: boolean;
    pagination: TablePagination;
  }>(),
  {
    loading: false,
    removing: false,
  },
);

const emit = defineEmits<{
  request: [payload: TableRequestPayload];
  'update:pagination': [value: TablePagination];
  view: [id: string];
  delete: [id: string];
}>();

/**
 * Repassa o estado de paginação publicado pelo QTable para que a página
 * mantenha a referência reativa consumida pelo modo server-side.
 */
function onPaginationUpdate(value: QTablePaginationPayload): void {
  emit('update:pagination', {
    page: value.page,
    rowsPerPage: value.rowsPerPage,
    sortBy: value.sortBy ?? '',
    descending: value.descending,
    rowsNumber: value.rowsNumber ?? props.pagination.rowsNumber,
  });
}

const columns: QTableColumn[] = [
  {
    name: 'sourceAccount',
    label: 'Conta de origem',
    align: 'left',
    field: 'sourceAccount',
  },
  {
    name: 'destinationAccount',
    label: 'Conta de destino',
    align: 'left',
    field: 'destinationAccount',
  },
  {
    name: 'amount',
    label: 'Valor original',
    align: 'right',
    field: 'amount',
    format: (value: unknown) => formatCurrency(Number(value)),
  },
  {
    name: 'fee',
    label: 'Taxa',
    align: 'right',
    field: 'fee',
    format: (value: unknown) => formatCurrency(Number(value)),
  },
  {
    name: 'totalAmount',
    label: 'Valor total',
    align: 'right',
    field: 'totalAmount',
    format: (value: unknown) => formatCurrency(Number(value)),
  },
  {
    name: 'transferDate',
    label: 'Data da transferência',
    align: 'left',
    field: 'transferDate',
    format: (value: unknown) => formatTransferDate(String(value)),
  },
  {
    name: 'scheduledAt',
    label: 'Data do agendamento',
    align: 'left',
    field: 'scheduledAt',
    format: (value: unknown) => formatScheduledAt(String(value)),
  },
  {
    name: 'actions',
    label: 'Ações',
    align: 'center',
    field: () => 'actions',
  },
];

function onRequest(payload: TableRequestPayload): void {
  emit('request', payload);
}
</script>
