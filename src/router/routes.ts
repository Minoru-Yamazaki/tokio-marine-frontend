import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'transfer-list',
        component: () => import('pages/transfers/TransferListPage.vue'),
      },
      {
        path: 'transfers/new',
        name: 'transfer-create',
        component: () => import('pages/transfers/TransferCreatePage.vue'),
      },
      {
        path: 'transfers/:id',
        name: 'transfer-details',
        component: () => import('pages/transfers/TransferDetailsPage.vue'),
      },
    ],
  },

  // Sempre manter como última rota.
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
