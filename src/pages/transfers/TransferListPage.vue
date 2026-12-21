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
      :removing="removing"
      @request="onRequest"
      @view="goToDetails"
      @delete="confirmRemoval"
    />
  </q-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import AppError from 'components/shared/AppError.vue';
import AppEmptyState from 'components/shared/AppEmptyState.vue';
import TransferTable from 'src/modules/transfers/components/TransferTable.vue';
import { useTransferList } from 'src/modules/transfers/composables/useTransferList';

const router = useRouter();
const $q = useQuasar();

const {
  transfers,
  loading,
  errorMessage,
  removing,
  removeError,
  isEmpty,
  pagination,
  fetchPage,
  onRequest,
  retry,
  removeTransfer,
} = useTransferList();

onMounted(() => {
  void fetchPage();
});

function goToDetails(id: string): void {
  void router.push({ name: 'transfer-details', params: { id } });
}

function confirmRemoval(id: string): void {
  $q.dialog({
    title: 'Excluir agendamento',
    message: 'Tem certeza que deseja excluir este agendamento?',
    persistent: true,
    ok: {
      label: 'Excluir',
      unelevated: true,
      noCaps: true,
      color: 'negative',
    },
    cancel: {
      label: 'Cancelar',
      flat: true,
      noCaps: true,
      color: 'primary',
    },
  }).onOk(async () => {
    const removed = await removeTransfer(id);

    $q.notify({
      type: removed ? 'positive' : 'negative',
      message: removed
        ? 'Agendamento excluído com sucesso.'
        : (removeError.value ?? 'Não foi possível excluir o agendamento.'),
      position: 'top',
    });
  });
}
</script>
