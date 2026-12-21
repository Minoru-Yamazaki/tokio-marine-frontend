<template>
  <div class="flex flex-center q-pa-xl" role="status">
    <div class="column items-center q-gutter-sm text-grey-7">
      <q-icon name="inbox" size="48px" />
      <span>{{ message }}</span>
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string | undefined;
  }>(),
  {
    message: 'Nenhum registro encontrado.',
  },
);
</script>
