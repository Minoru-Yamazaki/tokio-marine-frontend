import { describe, expect, it } from 'vitest';
import { mountWithQuasar } from 'src/test/quasarMount';
import AppError from './AppError.vue';

describe('AppError', () => {
  it('apresenta a mensagem de erro e detalhes de validação', () => {
    const wrapper = mountWithQuasar(AppError, {
      props: {
        message: 'Não foi possível processar a solicitação.',
        details: ['Data deve ser futura.', 'Conta inválida.'],
      },
    });

    expect(wrapper.text()).toContain('Não foi possível processar a solicitação.');
    expect(wrapper.text()).toContain('Data deve ser futura.');
    expect(wrapper.text()).toContain('Conta inválida.');
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
  });

  it('emite retry quando o usuário solicita nova tentativa', async () => {
    const wrapper = mountWithQuasar(AppError, {
      props: { message: 'Falha de conexão.' },
    });

    const button = wrapper.find('button');
    expect(button.exists()).toBe(true);

    await button.trigger('click');

    expect(wrapper.emitted('retry')).toHaveLength(1);
  });
});
