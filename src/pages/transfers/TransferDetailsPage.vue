<template>
  <q-page padding>
    <div class="text-h4 q-mb-md">Detalhes do agendamento</div>

    <app-loading v-if="loading" />

    <app-empty-state v-else-if="notFound" message="Agendamento não encontrado.">
      <template #action>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="list"
          label="Voltar ao extrato"
          :to="{ name: 'transfer-list' }"
        />
      </template>
    </app-empty-state>

    <app-error v-else-if="errorMessage !== null" :message="errorMessage" @retry="fetchTransfer" />

    <div v-else-if="transfer !== null" class="row justify-center">
      <div class="col-12 col-md-8">
        <transfer-summary :title="`Agendamento ${transfer.id}`" :transfer="transfer" />

        <q-btn
          class="q-mt-md"
          color="primary"
          outline
          no-caps
          icon="arrow_back"
          label="Voltar ao extrato"
          :to="{ name: 'transfer-list' }"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import AppLoading from 'components/shared/AppLoading.vue';
import AppError from 'components/shared/AppError.vue';
import AppEmptyState from 'components/shared/AppEmptyState.vue';
import TransferSummary from 'src/modules/transfers/components/TransferSummary.vue';
import { useTransferDetails } from 'src/modules/transfers/composables/useTransferDetails';

const route = useRoute();

const id = typeof route.params.id === 'string' ? route.params.id : '';

const { transfer, loading, notFound, errorMessage, fetchTransfer } = useTransferDetails(id);

onMounted(() => {
  void fetchTransfer();
});
</script>
