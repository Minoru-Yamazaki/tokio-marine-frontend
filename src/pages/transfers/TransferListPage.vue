<template>
  <q-page padding>
    <div class="text-h4 q-mb-md">Extrato de agendamentos</div>

    <app-error v-if="errorMessage !== null" :message="errorMessage" @retry="retry" />

    <app-empty-state
      v-else-if="isEmpty && !loading"
      message="Nenhum agendamento realizado até o momento."
    >
      <template #action>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          label="Agendar transferência"
          :to="{ name: 'transfer-create' }"
        />
      </template>
    </app-empty-state>

    <transfer-table
      v-else
      v-model:pagination="pagination"
      :rows="transfers"
      :loading="loading"
      @request="onRequest"
      @view="goToDetails"
    />
  </q-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import AppError from 'components/shared/AppError.vue';
import AppEmptyState from 'components/shared/AppEmptyState.vue';
import TransferTable from 'src/modules/transfers/components/TransferTable.vue';
import { useTransferList } from 'src/modules/transfers/composables/useTransferList';

const router = useRouter();

const { transfers, loading, errorMessage, isEmpty, pagination, fetchPage, onRequest, retry } =
  useTransferList();

onMounted(() => {
  void fetchPage();
});

function goToDetails(id: string): void {
  void router.push({ name: 'transfer-details', params: { id } });
}
</script>
