<template>
  <q-form class="q-gutter-md" @submit.prevent="onSubmit">
    <q-input
      v-model="form.sourceAccount"
      label="Conta de origem"
      hint="Deve conter exatamente 10 dígitos numéricos."
      mask="##########"
      outlined
      :disable="submitting"
      :rules="sourceAccountRules"
      autocomplete="off"
      inputmode="numeric"
    />

    <q-input
      v-model="form.destinationAccount"
      label="Conta de destino"
      hint="Deve conter exatamente 10 dígitos numéricos e ser diferente da origem."
      mask="##########"
      outlined
      :disable="submitting"
      :rules="destinationAccountRules"
      autocomplete="off"
      inputmode="numeric"
    />

    <q-input
      v-model="form.amount"
      label="Valor da transferência"
      hint="Valor original, maior que zero. A taxa é calculada pelo servidor."
      type="number"
      step="0.01"
      min="0"
      outlined
      :disable="submitting"
      :rules="amountRules"
      inputmode="decimal"
    />

    <q-input
      v-model="form.transferDate"
      label="Data da transferência"
      hint="Data civil no formato AAAA-MM-DD, hoje ou futura."
      mask="####-##-##"
      outlined
      :disable="submitting"
      :rules="transferDateRules"
    >
      <template #append>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="form.transferDate" mask="YYYY-MM-DD" :options="dateOptions">
              <div class="row items-center justify-end q-gutter-sm">
                <q-btn v-close-popup label="Fechar" color="primary" flat no-caps />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>

    <app-error
      v-if="error"
      :message="error.message"
      :details="error.validationMessages"
      retry-label="Enviar novamente"
      @retry="onSubmit"
    />

    <div class="q-pt-sm">
      <q-btn
        label="Agendar transferência"
        type="submit"
        color="primary"
        unelevated
        no-caps
        icon="schedule"
        :loading="submitting"
        :disable="submitting"
      />
    </div>
  </q-form>
</template>

<script setup lang="ts">
import AppError from 'components/shared/AppError.vue';
import { isValidTransferDate } from '../validators/transfer.validators';
import { useTransferForm } from '../composables/useTransferForm';
import type { TransferResponse } from '../types/transfer.types';

const emit = defineEmits<{
  submitted: [transfer: TransferResponse];
}>();

const {
  form,
  submitting,
  error,
  sourceAccountRules,
  destinationAccountRules,
  amountRules,
  transferDateRules,
  submit,
} = useTransferForm();

function dateOptions(date: string): boolean {
  // O QDate informa as datas no formato interno YYYY/MM/DD.
  return isValidTransferDate(date.replace(/\//g, '-'));
}

async function onSubmit(): Promise<void> {
  const transfer = await submit();
  if (transfer !== null) {
    emit('submitted', transfer);
  }
}

// Disponibilizado para execução de testes automatizados.
defineExpose({ submit });
</script>
