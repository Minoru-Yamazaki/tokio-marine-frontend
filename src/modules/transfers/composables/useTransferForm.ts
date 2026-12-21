import { computed, reactive, ref } from 'vue';
import { extractApiError, type ApiError } from 'src/modules/shared/http/httpClient';
import { scheduleTransfer } from '../api/transferApi';
import type { TransferResponse } from '../types/transfer.types';
import {
  areAccountsDifferent,
  isValidAccount,
  isValidAmount,
  isValidTransferDate,
  parseAmount,
} from '../validators/transfer.validators';

/** Estado editável do formulário de agendamento. */
export interface TransferFormState {
  sourceAccount: string;
  destinationAccount: string;
  amount: string;
  transferDate: string;
}

type ValidationRule = (value: string) => boolean | string;

/**
 * Concentra estado, validações e envio do formulário de agendamento.
 * A comunicação com a API acontece exclusivamente pelo serviço do módulo.
 */
export function useTransferForm() {
  const form = reactive<TransferFormState>({
    sourceAccount: '',
    destinationAccount: '',
    amount: '',
    transferDate: '',
  });

  const submitting = ref(false);
  const result = ref<TransferResponse | null>(null);
  const error = ref<ApiError | null>(null);

  const sourceAccountRules: ValidationRule[] = [
    (value: string) =>
      isValidAccount(value) || 'A conta de origem deve conter exatamente 10 dígitos numéricos.',
  ];

  const destinationAccountRules = computed<ValidationRule[]>(() => [
    (value: string) =>
      isValidAccount(value) || 'A conta de destino deve conter exatamente 10 dígitos numéricos.',
    (value: string) =>
      areAccountsDifferent(form.sourceAccount, value) ||
      'A conta de destino deve ser diferente da conta de origem.',
  ]);

  const amountRules: ValidationRule[] = [
    (value: string) => isValidAmount(value) || 'Informe um valor maior que zero.',
  ];

  const transferDateRules: ValidationRule[] = [
    (value: string) =>
      isValidTransferDate(value) || 'A data da transferência deve ser hoje ou uma data futura.',
  ];

  function isValid(): boolean {
    return (
      isValidAccount(form.sourceAccount) &&
      isValidAccount(form.destinationAccount) &&
      areAccountsDifferent(form.sourceAccount, form.destinationAccount) &&
      isValidAmount(form.amount) &&
      isValidTransferDate(form.transferDate)
    );
  }

  async function submit(): Promise<TransferResponse | null> {
    if (submitting.value || !isValid()) {
      return null;
    }

    submitting.value = true;
    error.value = null;

    try {
      result.value = await scheduleTransfer({
        sourceAccount: form.sourceAccount,
        destinationAccount: form.destinationAccount,
        amount: parseAmount(form.amount),
        transferDate: form.transferDate,
      });
      return result.value;
    } catch (failure: unknown) {
      error.value = extractApiError(failure);
      return null;
    } finally {
      submitting.value = false;
    }
  }

  return {
    form,
    submitting,
    result,
    error,
    sourceAccountRules,
    destinationAccountRules,
    amountRules,
    transferDateRules,
    submit,
  };
}
