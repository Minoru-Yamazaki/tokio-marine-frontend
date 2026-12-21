<template>
  <q-page padding>
    <div class="text-h4 q-mb-md">Novo agendamento</div>

    <div class="row q-col-gutter-md justify-center">
      <div class="col-12 col-md-7">
        <transfer-form @submitted="onSubmitted" />
      </div>

      <div v-if="result !== null" class="col-12 col-md-5">
        <transfer-summary title="Agendamento confirmado" :transfer="result" />

        <div class="q-mt-md q-gutter-sm">
          <q-btn
            color="primary"
            unelevated
            no-caps
            icon="visibility"
            label="Ver detalhes"
            :to="{ name: 'transfer-details', params: { id: result.id } }"
          />
          <q-btn
            color="primary"
            outline
            no-caps
            icon="list"
            label="Voltar ao extrato"
            :to="{ name: 'transfer-list' }"
          />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import TransferForm from 'src/modules/transfers/components/TransferForm.vue';
import TransferSummary from 'src/modules/transfers/components/TransferSummary.vue';
import type { TransferResponse } from 'src/modules/transfers/types/transfer.types';

const $q = useQuasar();

const result = ref<TransferResponse | null>(null);

function onSubmitted(transfer: TransferResponse): void {
  result.value = transfer;
  $q.notify({
    type: 'positive',
    message: 'Transferência agendada com sucesso.',
    position: 'top',
  });
}
</script>
