import { describe, expect, it } from 'vitest';
import { mountWithQuasar } from 'src/test/quasarMount';
import AppLoading from './AppLoading.vue';

describe('AppLoading', () => {
  it('apresenta mensagem padrão durante o carregamento', () => {
    const wrapper = mountWithQuasar(AppLoading);

    expect(wrapper.text()).toContain('Carregando...');
    expect(wrapper.find('[role="status"]').exists()).toBe(true);
  });

  it('apresenta mensagem personalizada quando informada', () => {
    const wrapper = mountWithQuasar(AppLoading, {
      props: { message: 'Consultando extrato...' },
    });

    expect(wrapper.text()).toContain('Consultando extrato...');
  });
});
