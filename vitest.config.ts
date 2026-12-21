import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

const root = new URL('./', import.meta.url);

const alias = (path: string): string => fileURLToPath(new URL(path, root));

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // O Vitest resolve a condição "node" do pacote quasar, que aponta para o
      // build SSR sem componentes. Forçamos o build ESM de browser.
      quasar: fileURLToPath(new URL('./node_modules/quasar/dist/quasar.client.js', root)),
      src: alias('./src'),
      components: alias('./src/components'),
      layouts: alias('./src/layouts'),
      pages: alias('./src/pages'),
      boot: alias('./src/boot'),
      assets: alias('./src/assets'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    globals: false,
  },
});
