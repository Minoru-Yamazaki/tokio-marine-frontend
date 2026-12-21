/**
 * Validações de entrada do formulário de transferência.
 * Finalidade exclusiva de experiência do usuário; o backend permanece
 * responsável pelas validações de negócio.
 */

export const ACCOUNT_LENGTH = 10;

const ACCOUNT_PATTERN = new RegExp(`^\\d{${ACCOUNT_LENGTH}}$`);
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Exige conta com exatamente 10 dígitos numéricos. */
export function isValidAccount(value: string): boolean {
  return ACCOUNT_PATTERN.test(value);
}

/** Exige contas de origem e destino diferentes. */
export function areAccountsDifferent(sourceAccount: string, destinationAccount: string): boolean {
  return sourceAccount.trim() !== destinationAccount.trim();
}

/**
 * Converte valores em texto para número.
 * Textos com vírgula usam o separador decimal brasileiro (pontos como
 * milhar); textos apenas com ponto seguem o formato JavaScript.
 */
export function parseAmount(value: string | number): number {
  if (typeof value === 'number') {
    return value;
  }
  const text = value.trim();
  if (text.includes(',')) {
    return Number(text.replace(/\./g, '').replace(',', '.'));
  }
  return Number(text);
}

/** Exige valor maior que zero. */
export function isValidAmount(value: string | number): boolean {
  const amount = typeof value === 'number' ? value : parseAmount(value);
  return Number.isFinite(amount) && amount > 0;
}

/**
 * Exige data de transferência igual ou posterior à data atual.
 * Compara datas civis no fuso local, sem conversão UTC.
 * A data de referência é obtida no momento da chamada, salvo quando
 * informada explicitamente (útil em testes).
 */
export function isValidTransferDate(value: string, now: Date = new Date()): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }
  const [yearPart, monthPart, dayPart] = value.split('-');
  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);
  const transferDate = new Date(year, month - 1, day);
  if (
    transferDate.getFullYear() !== year ||
    transferDate.getMonth() !== month - 1 ||
    transferDate.getDate() !== day
  ) {
    return false;
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return transferDate.getTime() >= today.getTime();
}
