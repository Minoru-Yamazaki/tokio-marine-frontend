<template>
  <q-card flat bordered class="q-pa-md">
    <q-card-section>
      <div class="text-h6">
        {{ title }}
      </div>
    </q-card-section>

    <q-separator inset />

    <q-list dense>
      <q-item>
        <q-item-section>
          <q-item-label caption> Identificador </q-item-label>
          <q-item-label>
            {{ transfer.id }}
          </q-item-label>
        </q-item-section>
      </q-item>

      <q-item>
        <q-item-section>
          <q-item-label caption> Conta de origem </q-item-label>
          <q-item-label>
            {{ transfer.sourceAccount }}
          </q-item-label>
        </q-item-section>
        <q-item-section>
          <q-item-label caption> Conta de destino </q-item-label>
          <q-item-label>
            {{ transfer.destinationAccount }}
          </q-item-label>
        </q-item-section>
      </q-item>

      <q-item>
        <q-item-section>
          <q-item-label caption> Valor original </q-item-label>
          <q-item-label>
            {{ formatCurrency(transfer.amount) }}
          </q-item-label>
        </q-item-section>
        <q-item-section>
          <q-item-label caption> Taxa </q-item-label>
          <q-item-label>
            {{ formatCurrency(transfer.fee) }}
          </q-item-label>
        </q-item-section>
      </q-item>

      <q-item>
        <q-item-section>
          <q-item-label caption> Valor total </q-item-label>
          <q-item-label class="text-weight-medium">
            {{ formatCurrency(transfer.totalAmount) }}
          </q-item-label>
        </q-item-section>
      </q-item>

      <q-item>
        <q-item-section>
          <q-item-label caption> Data da transferência </q-item-label>
          <q-item-label>
            {{ formatTransferDate(transfer.transferDate) }}
          </q-item-label>
        </q-item-section>
        <q-item-section>
          <q-item-label caption> Data do agendamento </q-item-label>
          <q-item-label>
            {{ formatScheduledAt(transfer.scheduledAt) }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </q-card>
</template>

<script setup lang="ts">
import {
  formatCurrency,
  formatScheduledAt,
  formatTransferDate,
} from '../utils/transfer.formatters';
import type { TransferResponse } from '../types/transfer.types';

withDefaults(
  defineProps<{
    transfer: TransferResponse;
    title?: string | undefined;
  }>(),
  {
    title: 'Resumo do agendamento',
  },
);
</script>
