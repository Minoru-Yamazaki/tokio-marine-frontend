import axios, { AxiosError, type AxiosInstance } from 'axios';

/**
 * Payload normalizado para erros de comunicação com a API.
 * Mantém o transporte desacoplado da apresentação: componentes e
 * composables consomem este contrato, nunca o Axios diretamente.
 */
export interface ApiError {
  /** Código de status HTTP, quando a requisição chegou ao servidor. */
  status?: number;
  /** Mensagem pronta para exibição ao usuário. */
  message: string;
  /** Mensagens de validação retornadas pelo backend, quando disponíveis. */
  validationMessages?: string[];
  /** Indica falha de conexão/timeout antes de obter resposta. */
  networkError: boolean;
}

const REQUEST_TIMEOUT_MS = 15000;

const baseURL = process.env.VITE_API_BASE_URL ?? '';

/**
 * Instância centralizada do Axios utilizada por todos os serviços da aplicação.
 */
export const api: AxiosInstance = axios.create({
  baseURL,
  timeout: REQUEST_TIMEOUT_MS,
});

function messageFromStatus(status: number): string {
  if (status === 400) {
    return 'Não foi possível processar a solicitação. Verifique os dados informados.';
  }
  if (status === 404) {
    return 'O recurso solicitado não foi encontrado.';
  }
  if (status >= 500) {
    return 'Erro interno do servidor. Tente novamente em instantes.';
  }
  return 'A solicitação não pôde ser concluída.';
}

function extractValidationMessages(data: unknown): string[] | undefined {
  if (data !== null && typeof data === 'object') {
    const record = data as Record<string, unknown>;

    if (Array.isArray(record.errors)) {
      const messages = record.errors
        .map((entry) => {
          if (entry !== null && typeof entry === 'object') {
            const message = (entry as Record<string, unknown>).message;
            if (typeof message === 'string') {
              return message;
            }
          }
          if (typeof entry === 'string') {
            return entry;
          }
          return undefined;
        })
        .filter((entry): entry is string => entry !== undefined);

      if (messages.length > 0) {
        return messages;
      }
    }

    if (typeof record.message === 'string' && record.message.length > 0) {
      return [record.message];
    }
  }

  return undefined;
}

/**
 * Converte qualquer falha de comunicação em um ApiError com mensagem
 * compreensível, distinguindo validação, 404, 5xx, timeout e conexão.
 * Erros já normalizados pelos interceptors são reaproveitados.
 */
export function extractApiError(error: unknown): ApiError {
  if (
    error !== null &&
    typeof error === 'object' &&
    typeof (error as ApiError).message === 'string' &&
    typeof (error as ApiError).networkError === 'boolean'
  ) {
    return error as ApiError;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;
    const data: unknown = axiosError.response?.data;
    const validationMessages = extractValidationMessages(data);

    if (axiosError.code === 'ECONNABORTED') {
      return {
        message: 'A resposta do servidor demorou demais. Tente novamente.',
        networkError: true,
      };
    }

    if (!axiosError.response) {
      return {
        message: 'Não foi possível conectar ao servidor. Verifique sua conexão.',
        networkError: true,
      };
    }

    return {
      message: messageFromStatus(status ?? 0),
      ...(status !== undefined ? { status } : {}),
      ...(validationMessages !== undefined ? { validationMessages } : {}),
      networkError: false,
    };
  }

  return {
    message: 'Ocorreu um erro inesperado. Tente novamente.',
    networkError: false,
  };
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(extractApiError(error)),
);
