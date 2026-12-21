<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Abrir menu de navegação"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title> Agendamento de Transferências </q-toolbar-title>

        <q-btn
          flat
          no-caps
          icon="add"
          label="Novo agendamento"
          aria-label="Criar novo agendamento de transferência"
          :to="{ name: 'transfer-create' }"
        />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered :width="260">
      <q-list>
        <q-item-label header> Navegação </q-item-label>

        <q-item v-for="item in navigationItems" :key="item.label" clickable :to="item.to">
          <q-item-section avatar>
            <q-icon :name="item.icon" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ item.label }}</q-item-label>
            <q-item-label caption>
              {{ item.caption }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { RouteLocationNamedRaw } from 'vue-router';

interface NavigationItem {
  label: string;
  caption: string;
  icon: string;
  to: RouteLocationNamedRaw;
}

const navigationItems: NavigationItem[] = [
  {
    label: 'Extrato',
    caption: 'Agendamentos realizados',
    icon: 'list',
    to: { name: 'transfer-list' },
  },
  {
    label: 'Novo agendamento',
    caption: 'Agendar uma transferência',
    icon: 'schedule',
    to: { name: 'transfer-create' },
  },
];

const leftDrawerOpen = ref(false);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}
</script>
