import { describe, expect, it } from 'vitest';
import { mountWithQuasar } from 'src/test/quasarMount';
import AppEmptyState from './AppEmptyState.vue';

describe('AppEmptyState', () => {
  it('apresenta mensagem padrão de lista vazia', () => {
    const wrapper = mountWithQuasar(AppEmptyState);

    expect(wrapper.text()).toContain('Nenhum registro encontrado.');
  });

  it('apresenta mensagem personalizada e conteúdo do slot de ação', () => {
    const wrapper = mountWithQuasar(AppEmptyState, {
      props: { message: 'Nenhum agendamento realizado.' },
      slots: {
        action: '<button data-test="nova">Agendar</button>',
      },
    });

    expect(wrapper.text()).toContain('Nenhum agendamento realizado.');
    expect(wrapper.find('[data-test="nova"]').exists()).toBe(true);
  });
});
