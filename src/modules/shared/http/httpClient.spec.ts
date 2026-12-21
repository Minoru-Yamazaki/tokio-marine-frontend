import { describe, expect, it } from 'vitest';
import { extractApiError } from './httpClient';

function axiosLikeError(payload: { code?: string; status?: number; data?: unknown }): unknown {
  return {
    isAxiosError: true,
    code: payload.code,
    response:
      payload.status === undefined && payload.data === undefined
        ? undefined
        : {
            status: payload.status,
            data: payload.data,
          },
  };
}

describe('extractApiError', () => {
  it('aproveita erros já normalizados pelos interceptors', () => {
    const normalized = {
      message: 'Já normalizado.',
      networkError: false,
      status: 400,
    };

    expect(extractApiError(normalized)).toEqual(normalized);
  });

  it('traduz timeout em mensagem compreensível', () => {
    const error = extractApiError(axiosLikeError({ code: 'ECONNABORTED', status: 500, data: {} }));

    expect(error.networkError).toBe(true);
    expect(error.message).toContain('demorou demais');
  });

  it('traduz falhas de conexão sem resposta do servidor', () => {
    const error = extractApiError(axiosLikeError({ code: 'ERR_NETWORK' }));

    expect(error.networkError).toBe(true);
    expect(error.message).toContain('Não foi possível conectar');
  });

  it('extrai mensagens de validação retornadas pelo backend', () => {
    const error = extractApiError(
      axiosLikeError({
        status: 400,
        data: {
          errors: [
            { field: 'transferDate', message: 'Data deve ser futura.' },
            'Conta de destino inválida.',
          ],
        },
      }),
    );

    expect(error.status).toBe(400);
    expect(error.validationMessages).toEqual([
      'Data deve ser futura.',
      'Conta de destino inválida.',
    ]);
  });

  it('extrai a mensagem única quando o backend retorna apenas message', () => {
    const error = extractApiError(
      axiosLikeError({ status: 400, data: { message: 'Requisição inválida.' } }),
    );

    expect(error.validationMessages).toEqual(['Requisição inválida.']);
  });

  it('trata 404 com mensagem específica', () => {
    const error = extractApiError(axiosLikeError({ status: 404, data: {} }));

    expect(error.status).toBe(404);
    expect(error.message).toContain('não foi encontrado');
  });

  it('trata erros 5xx com mensagem de servidor', () => {
    const error = extractApiError(axiosLikeError({ status: 503, data: {} }));

    expect(error.status).toBe(503);
    expect(error.message).toContain('Erro interno');
  });

  it('retorna mensagem genérica para falhas desconhecidas', () => {
    const error = extractApiError(new Error('boom'));

    expect(error.message).toContain('inesperado');
    expect(error.networkError).toBe(false);
  });
});
