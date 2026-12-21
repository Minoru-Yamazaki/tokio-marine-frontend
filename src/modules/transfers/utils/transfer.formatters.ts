/**
 * Formatadores compartilhados de apresentação.
 * Não realizam cálculos de taxas ou valores; apenas formatam dados
 * retornados pelo backend.
 */

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** Formata um valor monetário no padr brasileiro (R$). */
export function formatCurrency(value: number): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '-';
  }
  return currencyFormatter.format(value);
}

function isValidIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/**
 * Formata a data civil da transferência (`yyyy-MM-dd`) como `dd/MM/yyyy`.
 * Realiza o parse manual dos componentes para evitar qualquer conversão
 * de fuso horário (UTC) sobre datas apenas-data.
 */
export function formatTransferDate(value: string): string {
  if (!isValidIsoDate(value)) {
    return value;
  }
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Formata o instante do agendamento (ISO 8601) em data e hora legíveis.
 *
 * Valores com designador de fuso (`Z` ou offset `±hh:mm`) são convertidos
 * para o fuso horário local do navegador. Valores sem designador são
 * apresentados exatamente como retornados pelo backend, que é a fonte de
 * verdade da data de agendamento — qualquer conversão aqui deslocaria a
 * hora exibida em relação ao valor persistido.
 */
export function formatScheduledAt(value: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    return '-';
  }

  const naive = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (naive !== null && !/(?:Z|[+-]\d{2}:?\d{2})$/.test(value)) {
    const [, year, month, day, hour, minute] = naive;
    return `${day}/${month}/${year} ${hour}:${minute}`;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return dateTimeFormatter.format(parsed);
}
