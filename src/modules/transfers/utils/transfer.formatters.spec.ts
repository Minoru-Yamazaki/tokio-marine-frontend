import { describe, expect, it } from 'vitest';
import { formatCurrency, formatScheduledAt, formatTransferDate } from './transfer.formatters';

describe('formatCurrency', () => {
  it('formata valores no padrão monetário brasileiro', () => {
    const expected = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(1028);

    expect(formatCurrency(1028)).toBe(expected);
    expect(formatCurrency(1028)).toContain('1.028,00');
    expect(formatCurrency(0.5)).toContain('0,50');
  });

  it('retorna um valor neutro para entradas inválidas', () => {
    expect(formatCurrency(Number.NaN)).toBe('-');
    expect(formatCurrency(Number.POSITIVE_INFINITY)).toBe('-');
  });
});

describe('formatTransferDate', () => {
  it('formata datas civis yyyy-MM-dd como dd/MM/yyyy', () => {
    expect(formatTransferDate('2026-12-30')).toBe('30/12/2026');
    expect(formatTransferDate('2027-02-28')).toBe('28/02/2027');
  });

  it('não desloca a data por conversão de fuso horário', () => {
    // Ao longo de 2026 há fusos locais onde new Date('2026-12-30')
    // deslocaria o dia; o formatador manual preserva a data civil.
    expect(formatTransferDate('2026-06-15')).toBe('15/06/2026');
    expect(formatTransferDate('2026-01-01')).toBe('01/01/2026');
  });

  it('mantém valores que não seguem o contrato de data', () => {
    expect(formatTransferDate('30/12/2026')).toBe('30/12/2026');
    expect(formatTransferDate('')).toBe('');
  });
});

describe('formatScheduledAt', () => {
  it('formata instantes ISO em data e hora locais legíveis', () => {
    const formatted = formatScheduledAt('2026-12-20T18:30:00Z');

    expect(formatted).toBe(
      new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date('2026-12-20T18:30:00Z')),
    );
  });

  it('exibe valores sem designador de fuso exatamente como persistidos', () => {
    // O backend é a fonte de verdade: a hora retornada deve ser exibida
    // sem conversão, ainda que o navegador esteja em outro fuso.
    expect(formatScheduledAt('2026-12-21T00:30:00')).toBe('21/12/2026 00:30');
    expect(formatScheduledAt('2026-12-20T21:30:00')).toBe('20/12/2026 21:30');
  });

  it('mantém valores inválidos e vazios', () => {
    expect(formatScheduledAt('')).toBe('-');
    expect(formatScheduledAt('não é uma data')).toBe('não é uma data');
  });
});
