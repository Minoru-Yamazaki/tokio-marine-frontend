<template>
  <div class="flex flex-center q-pa-xl" role="status" aria-live="polite">
    <div class="column items-center q-gutter-sm">
      <q-spinner size="48px" color="primary" />
      <span class="text-grey-7">{{ message }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string | undefined;
  }>(),
  {
    message: 'Carregando...',
  },
);
</script>
