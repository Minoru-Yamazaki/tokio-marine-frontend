<template>
  <q-banner class="bg-negative text-white" role="alert">
    <template #avatar>
      <q-icon name="error" />
    </template>

    <div>
      <div class="text-weight-medium">
        {{ message }}
      </div>

      <ul v-if="details && details.length > 0" class="q-mt-xs q-pl-md" style="text-align: left">
        <li v-for="detail in details" :key="detail">
          {{ detail }}
        </li>
      </ul>
    </div>

    <template #action>
      <q-btn
        color="white"
        text-color="negative"
        flat
        no-caps
        label="Tentar novamente"
        :aria-label="retryLabel"
        @click="emit('retry')"
      />
    </template>
  </q-banner>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message: string;
    details?: string[] | undefined;
    retryLabel?: string | undefined;
  }>(),
  {
    details: () => [],
    retryLabel: 'Tentar novamente a operação',
  },
);

const emit = defineEmits<{
  retry: [];
}>();
</script>
